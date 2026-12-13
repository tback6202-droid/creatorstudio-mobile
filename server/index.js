import 'dotenv/config';
import express from 'express';
import { AGENTS, createAgentPlan } from './agents.js';
import { generateWithAI, getAIStatus } from './ai.js';

const app = express();
const PORT = Number(process.env.PORT || 8787);
app.use(express.json({ limit: '2mb' }));

function specialistContext(plan) {
  return plan.selectedAgents.map((agent) => `- ${agent.name} (${agent.team}): ${agent.specialty}`).join('\n');
}

app.get('/api/health', async (_req, res) => {
  const ai = await getAIStatus({ probe: true });
  res.json({ ok: true, service: 'AgentStudio private AI API', mode: ai.provider, ai, agents: AGENTS.length });
});

app.get('/api/ai/status', async (_req, res) => {
  res.json(await getAIStatus({ probe: true }));
});

app.get('/api/agents', (_req, res) => {
  res.json({
    coordinator: 'AgentStudio Unified Orchestrator',
    total: AGENTS.length,
    teams: [...new Set(AGENTS.map((agent) => agent.team))],
    agents: AGENTS.map(({ id, name, team, specialty }) => ({ id, name, team, specialty })),
  });
});

// Generate a real script-to-video production plan using the self-hosted model.
app.post('/api/agents/dispatch', async (req, res) => {
  const task = typeof req.body?.task === 'string' ? req.body.task.trim() : '';
  if (!task) return res.status(400).json({ error: 'A non-empty task is required.' });
  if (task.length > 16000) return res.status(413).json({ error: 'Task is too long. Maximum 16,000 characters.' });
  const plan = createAgentPlan(task);
  try {
    const result = await generateWithAI({
      system: `You are AgentStudio, a professional AI video-production director coordinating specialist roles. Work as one coordinated AI, not as separate model instances. Relevant specialists:\n${specialistContext(plan)}\n\nCreate a useful production plan in clear Markdown. Include: concept and hook, polished narration/script, scene-by-scene storyboard with approximate timings, visual and camera directions, character/asset requirements, voice/music/SFX notes, transitions, and a final QA checklist. Respect the requested video length and language. Be specific and production-ready. If the user asks for 3D cartoon, describe 3D characters and animation; if 2D documentary, describe documentary visuals and motion graphics. Do not claim an MP4 has been rendered.`,
      messages: [{ role: 'user', content: task }],
      temperature: 0.65,
      maxTokens: 5000,
    });
    return res.json({ ...plan, status: 'completed', provider: (await getAIStatus()).provider, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI generation failed.';
    return res.status(503).json({ ...plan, status: 'unavailable', error: message, note: 'Check the self-hosted model server and model installation, then retry.' });
  }
});

app.post('/api/assistant', async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const cleanMessages = messages.filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-16).map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));
  const latest = [...cleanMessages].reverse().find((m) => m.role === 'user');
  if (!latest || !latest.content.trim()) return res.status(400).json({ error: 'A non-empty user message is required.' });
  const plan = createAgentPlan(latest.content);
  try {
    const reply = await generateWithAI({
      system: `You are the AgentStudio creative production assistant. Help users write scripts, design scenes, plan animation, choose assets and operate the studio. Be clear, practical and honest about capabilities. Relevant specialist roles: ${specialistContext(plan)}. Do not claim that tools ran or videos rendered unless the API confirms it.`,
      messages: cleanMessages,
      temperature: 0.7,
      maxTokens: 1800,
    });
    return res.json({ reply, mode: (await getAIStatus()).provider, agents: plan.selectedAgents });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI assistant unavailable.';
    return res.status(503).json({ error: message, mode: 'unavailable' });
  }
});

app.listen(PORT, '0.0.0.0', () => console.log(`AgentStudio private AI API listening on port ${PORT}`));
