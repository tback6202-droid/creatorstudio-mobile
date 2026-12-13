# AI Creator Studio

An all-in-one, mobile-first creative studio for planning, designing, and producing videos and animations.

## Phase 1 — Starter workspace
- Mobile-first dashboard
- Creative project cards and quick actions
- Responsive navigation
- React + TypeScript + Vite

## Run locally
```bash
npm install
npm run dev
```

The dev command starts the Vite website and the Assistant API server together. The API is available at `/api/health` and `/api/assistant`.

### Assistant API modes
- Starter mode works without a paid AI key and returns basic creator-workflow guidance; it is not a full generative AI model.
- To connect a compatible AI provider, set `AI_PROVIDER_URL`, `AI_PROVIDER_KEY`, and `AI_MODEL` as server environment variables. Never put provider secrets in frontend variables or commit a real `.env` file.

## Roadmap
1. Starter workspace and navigation
2. Story/script and storyboard tools
3. Asset and character library
4. Timeline-based video editor
5. AI generation and voice integrations
6. Export, cloud sync, and collaboration

> AI generation, rendering, and cloud features will be added in later phases with their required services and API credentials.
