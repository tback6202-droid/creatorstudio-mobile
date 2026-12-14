const DEFAULT_OLLAMA_URL = 'http://127.0.0.1:11434';

function openAICompatibleEndpoint(value) {
  const url = value.trim().replace(/\\/+$/, '');
  return /\\/chat\\/completions$/i.test(url) ? url : url + '/chat/completions';
}

function providerMode() {
  if (process.env.AI_PROVIDER === 'anthropic' && process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.AI_PROVIDER === 'openai-compatible' && process.env.AI_PROVIDER_URL && process.env.AI_PROVIDER_KEY) return 'openai-compatible';
  return 'ollama';
}

export async function getAIStatus({ probe = false } = {}) {
  const mode = providerMode();
  if (mode === 'anthropic') {
    return { provider: mode, configured: true, model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514' };
  }
  if (mode === 'openai-compatible') {
    return { provider: mode, configured: true, model: process.env.AI_MODEL || 'default' };
  }
  const base = (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_URL).replace(/\\/$/, '');
  const model = process.env.OLLAMA_MODEL || 'qwen2.5:7b';
  if (!probe) return { provider: 'ollama', configured: true, model, baseUrl: base };
  try {
    const response = await fetch(base + '/api/tags', { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return { provider: 'ollama', configured: true, connected: false, model, error: 'Ollama returned HTTP ' + response.status };
    const data = await response.json();
    const models = (data.models || []).map((item) => item.name);
    return { provider: 'ollama', configured: true, connected: true, model, modelAvailable: models.some((name) => name === model || name.startsWith(model + ':')), installedModels: models };
  } catch {
    return { provider: 'ollama', configured: true, connected: false, model, error: 'Ollama is not reachable. Start Ollama on the API server.' };
  }
}

export async function generateWithAI({ system, messages, temperature = 0.7, maxTokens = 3000 }) {
  const mode = providerMode();
  if (mode === 'anthropic') {
    const response = await fetch(process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',
        max_tokens: maxTokens,
        temperature,
        system,
        messages: messages.map(({ role, content }) => ({ role, content })),
      }),
      signal: AbortSignal.timeout(120000),
    });
    if (!response.ok) throw new Error('Claude API returned HTTP ' + response.status + ': ' + (await response.text()).slice(0, 300));
    const data = await response.json();
    const content = (data.content || []).filter((item) => item.type === 'text').map((item) => item.text).join('\\n');
    if (!content) throw new Error('Claude returned an empty response.');
    return content;
  }

  if (mode === 'openai-compatible') {
    const response = await fetch(openAICompatibleEndpoint(process.env.AI_PROVIDER_URL), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.AI_PROVIDER_KEY },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'default', temperature, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] }),
      signal: AbortSignal.timeout(120000),
    });
    if (!response.ok) throw new Error('Configured model returned HTTP ' + response.status + ': ' + (await response.text()).slice(0, 300));
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || data.reply || data.output_text;
    if (!content) throw new Error('AI provider returned an empty response.');
    return content;
  }

  const base = (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_URL).replace(/\\/$/, '');
  const response = await fetch(base + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || 'qwen2.5:7b',
      stream: false,
      messages: [{ role: 'system', content: system }, ...messages],
      options: { temperature, num_predict: maxTokens },
    }),
    signal: AbortSignal.timeout(180000),
  });
  if (!response.ok) throw new Error('Self-hosted Ollama returned HTTP ' + response.status + ': ' + (await response.text()).slice(0, 300));
  const data = await response.json();
  const content = data.message?.content;
  if (!content) throw new Error('Local AI model returned an empty response.');
  return content;
}
