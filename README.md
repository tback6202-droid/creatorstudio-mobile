# AgentStudio (Creator Bharat workspace)

A private, responsive creative workspace for mobile and desktop. The project is being developed for one owner first; do not deploy publicly until the owner explicitly chooses hosting.

## Current development features
- Responsive Creator Bharat dashboard and new AgentStudio dark production dashboard.
- Script input with 2D Documentary / 3D Cartoon selection, 1/5/15/30/60-minute duration, language and visual style controls.
- AgentStudio dashboard calls the existing agent-dispatch API and displays the returned specialist plan.
- AI Assistant chat UI with browser-local chat history.
- Express API with health, assistant, agent-directory and agent-dispatch endpoints.
- 100 specialist role definitions grouped into 10 teams, coordinated by one orchestrator.
- AI Video workspace that sends a prompt to the orchestrator and displays selected specialist roles plus a production workflow.
- Self-hosted Ollama model adapter (default, no third-party API key required) plus optional OpenAI-compatible provider adapter.
- Real model-generated script production plans and assistant responses when the configured model server is reachable.

## Important status
The 100 agents are specialist role definitions coordinated by one orchestrator, not 100 independent AI models. Without model environment variables, the API runs a local planner and returns transparent task plans; it does not generate full AI content. A real AI model must be selected/hosted and configured before generative chat and production plans work.

The AgentStudio Generate action currently creates a specialist production plan only. It does not yet queue a real render job or create a finished video. It does not yet create a finished video. The 3D scene editor, Mixamo asset import/retargeting, timeline, renderer, audio pipeline and video export still need implementation and runtime testing.

## Run locally
```bash
npm install
npm run dev
```

The dev command starts the Vite website and Express API together. API endpoints:
- `GET /api/health`
- `GET /api/agents`
- `POST /api/agents/dispatch` with `{ "task": "..." }`
- `POST /api/assistant` with a `messages` array

## Optional model connection
Set these as server environment variables:
- `AI_PROVIDER_URL`
- `AI_PROVIDER_KEY`
- `AI_MODEL`

Never put secrets in frontend variables or commit a real `.env` file. The example configuration is in `.env.example`.

## Build roadmap
1. Finish and test the private workspace and agent orchestration.
2. Choose and host an open-source language model; connect it securely to the API.
3. Build script, storyboard and prompt-generation workflows.
4. Add a 3D viewport and compatible character/animation asset import (including Mixamo assets subject to their license).
5. Build a timeline, camera, lighting and scene controls.
6. Implement rendering, audio, subtitles and video export.
7. Add private authentication, persistent database and owner-controlled hosting.

## Verification
A GitHub commit means code is saved to the repository; it does not mean the app has been built, runtime-tested, or deployed. Test with `npm run build` and `npm run dev` before treating a feature as verified.
