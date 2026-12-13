import express from 'express';
import { AGENTS, createAgentPlan } from './agents.js';

const app = express();
const PORT = Number(process.env.PORT || 8787);
app.use(express.json({ limit: '1mb' }));

const hasModel = () => Boolean(process.env.AI_PROVIDER_URL && process.env.AI_PROVIDER_KEY);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'AI Creator Studio Assistant API',
    mode: hasModel() ? 'connected-model' : 'local-planner',
    agents: AGENTS.length,
  });
});

// Public directory of the 100 specialist roles coordinated by one orchestrator.
app.get('/api/agents', (_req, res) => {
  res.json({
    coordinator: 'Creator Studio Unified Orchestrator',
    total: AGENTS.length,
    teams: [...new Set(AGENTS.map((agent) => agent.team))],
    agents: AGENTS.map(({ id, name, team, specialty }) => ({ id, name, team, specialty })),
  });
});

// Assign a task to the most relevant specialists. With a model configured, the
// selected specialists collaborate through one model call; otherwise this
// endpoint returns a transparent local task plan (not a fake AI response).
app.post('/api/agents/dispatch', async (req, res) => {
  const task = typeof req.body?.task === 'string' ? req.body.task.trim() : '';
  if (!task) return res.status(400).json({ error: 'A non-empty task is required.' });

  const plan = createAgentPlan(task);
  if (!hasModel()) {
    return res.json({ ...plan, status: 'planned', note: 'Local planner is active. Configure a model on the server to generate AI work.' });
  }

  try {
    const specialists = plan.selectedAgents.map((agent) => `- ${agent.name} (${agent.team}): ${agent.specialty}`).join('\n');
    const upstream = await fetch(process.env.AI_PROVIDER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.AI_PROVIDER_KEY}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'default',
        messages: [
          { role: 'system', content: `You are the unified AI Creator Studio orchestrator. Coordinate these selected specialist roles as one team. Produce one coherent, practical result; do not claim separate models ran. Specialists:\n${specialists}` },
          { role: 'user', content: task },
        ],
      }),
    });
    if (!upstream.ok) return res.status(502).json({ error: 'AI model request failed.', detail: (await upstream.text()).slice(0, 400), ...plan });
    const data = await upstream.json();
    const result = data.choices?.[0]?.message?.content || data.reply || data.output_text;
    if (!result) return res.status(502).json({ error: 'AI model returned no result.', ...plan });
    return res.json({ ...plan, status: 'completed', result });
  } catch {
    return res.status(502).json({ error: 'Could not reach the configured AI model.', ...plan });
  }
});

app.post('/api/assistant', async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const latest = [...messages].reverse().find((m) => m && m.role === 'user' && typeof m.content === 'string');
  if (!latest || !latest.content.trim()) {
    return res.status(400).json({ error: 'A non-empty user message is required.' });
  }

  const plan = createAgentPlan(latest.content);

  // A single configured model is coordinated with the most relevant specialist roles.
  if (hasModel()) {
    try {
      const specialists = plan.selectedAgents.map((agent) => `${agent.name} (${agent.team})`).join(', ');
      const upstream = await fetch(process.env.AI_PROVIDER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.AI_PROVIDER_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'default',
          messages: [
            { role: 'system', content: `You are the unified AI Creator Studio assistant, coordinated by 100 specialist role definitions. For this request, consult these relevant specialists: ${specialists}. Return one helpful, practical answer. Never claim that 100 separate model instances ran.` },
            ...messages.filter((m) => ['user', 'assistant'].includes(m.role)).map((m) => ({ role: m.role, content: String(m.content).slice(0, 12000) })),
          ],
        }),
      });
      if (!upstream.ok) {
        const detail = await upstream.text();
        return res.status(502).json({ error: 'AI model request failed.', detail: detail.slice(0, 500) });
      }
      const data = await upstream.json();
      const reply = data.choices?.[0]?.message?.content || data.reply || data.output_text;
      if (!reply) return res.status(502).json({ error: 'AI model returned no assistant text.' });
      return res.json({ reply, mode: 'connected-model', agents: plan.selectedAgents });
    } catch {
      return res.status(502).json({ error: 'Could not reach the configured AI model.' });
    }
  }

  const prompt = latest.content.trim();
  const lower = prompt.toLowerCase();
  let reply;
  if (/(video|scene|animation|animate|jungle|cinematic|character|iron man)/i.test(lower)) {
    reply = `Let's prepare this for Creator Studio.\n\n**Your idea:** ${prompt}\n\n**Starter scene plan**\n1. Choose a suitable character (GLB/GLTF/FBX).\n2. Pick a matching Mixamo animation, such as idle, walk or run.\n3. Set the environment, lighting and camera.\n4. Preview the animation, adjust timing, then render.\n\n**Selected specialists:** ${plan.selectedAgents.map((agent) => agent.name).join(', ')}\n\nThe 100-role team is registered. Local planner mode is active; configure a model on the server for generative AI replies.`;
  } else {
    reply = `I'm the AI Creator Studio unified assistant. I received: "${prompt}"\n\n**Selected specialists:** ${plan.selectedAgents.map((agent) => agent.name).join(', ')}\n\nThe 100-role team is registered. This is local planner mode, not a connected generative AI model yet.`;
  }
  return res.json({ reply, mode: 'local-planner', agents: plan.selectedAgents });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Creator Studio API listening on port ${PORT}`);
});
