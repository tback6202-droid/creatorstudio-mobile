import express from 'express';

const app = express();
const PORT = Number(process.env.PORT || 8787);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'AI Creator Studio Assistant API', mode: process.env.AI_PROVIDER_URL ? 'connected-provider' : 'starter-mode' });
});

app.post('/api/assistant', async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const latest = [...messages].reverse().find((m) => m && m.role === 'user' && typeof m.content === 'string');
  if (!latest || !latest.content.trim()) {
    return res.status(400).json({ error: 'A non-empty user message is required.' });
  }

  // Optional OpenAI-compatible model endpoint. Secrets stay on the server.
  if (process.env.AI_PROVIDER_URL && process.env.AI_PROVIDER_KEY) {
    try {
      const upstream = await fetch(process.env.AI_PROVIDER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.AI_PROVIDER_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'default',
          messages: [
            { role: 'system', content: 'You are the helpful AI assistant inside AI Creator Studio. Help users plan scripts, storyboards, prompts and 3D animation scenes. Be clear and concise.' },
            ...messages.filter((m) => ['user', 'assistant'].includes(m.role)).map((m) => ({ role: m.role, content: String(m.content).slice(0, 12000) })),
          ],
        }),
      });
      if (!upstream.ok) {
        const detail = await upstream.text();
        return res.status(502).json({ error: 'AI provider request failed.', detail: detail.slice(0, 500) });
      }
      const data = await upstream.json();
      const reply = data.choices?.[0]?.message?.content || data.reply || data.output_text;
      if (!reply) return res.status(502).json({ error: 'AI provider returned no assistant text.' });
      return res.json({ reply, mode: 'connected-provider' });
    } catch (error) {
      return res.status(502).json({ error: 'Could not reach the configured AI provider.' });
    }
  }

  const prompt = latest.content.trim();
  const lower = prompt.toLowerCase();
  let reply;
  if (/(video|scene|animation|animate|jungle|cinematic|character|iron man)/i.test(lower)) {
    reply = `Let's prepare this for Creator Studio.\n\n**Your idea:** ${prompt}\n\n**Starter scene plan**\n1. Choose a suitable character (GLB/GLTF/FBX).\n2. Pick a matching Mixamo animation, such as idle, walk or run.\n3. Set the environment, lighting and camera.\n4. Preview the animation, adjust timing, then render.\n\n**Next step:** Tell me the character, location and action you want.\n\nNote: API starter mode is active. Connect a language-model provider in the server environment to enable fully generative AI replies.`;
  } else {
    reply = `I'm the AI Creator Studio Assistant API. I received: "${prompt}"\n\nI can help plan video ideas, scripts, storyboards and animation scenes. The API is running in starter mode; connect a language-model provider on the server to enable full AI conversation.`;
  }
  return res.json({ reply, mode: 'starter-mode' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Creator Studio API listening on port ${PORT}`);
});
