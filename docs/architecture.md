# AgentStudio — Phase 1 Architecture

## Product boundary

AgentStudio accepts one script or idea and produces a finished video through a coordinated workflow. Phase 1 ships the **2D documentary** path first. Phase 2 adds **3D cartoon** generation. A registry contains 100+ editable agent definitions; these are specialist instructions executed by a configurable provider, not 100 independent model subscriptions.

## System diagram

```mermaid
flowchart TB
  U[Creator: browser / mobile] --> WEB[Next.js Web App]
  WEB -->|HTTPS + session| API[Fastify API]
  WEB <-->|WebSocket progress / previews| API
  API --> AUTH[Auth + Project Service]
  API --> DB[(PostgreSQL)]
  API --> REDIS[(Redis / BullMQ)]
  API --> OBJ[(S3-compatible object storage)]
  API --> LLM[Provider Gateway]
  LLM --> MY[User's configured AI API]
  LLM --> ALT[Optional compatible providers]
  REDIS --> W[Worker Pool]
  W --> DAG[Workflow / DAG Orchestrator]
  DAG --> REG[Agent YAML Registry]
  DAG --> ASSET[Licensed Asset Resolver]
  ASSET --> SOURCES[Pexels / Pixabay / Wikimedia / Freesound / Poly Haven / Kenney / uploaded Mixamo files]
  W --> TTS[TTS + Subtitle adapters]
  W --> RENDER[2D Renderer: Remotion / FFmpeg]
  RENDER --> CHUNKS[10-second scene chunks]
  CHUNKS --> JOIN[FFmpeg concat + audio mux]
  JOIN --> QA[Automated QA + credits]
  QA --> OBJ
  OBJ --> WEB
```

## Monorepo layout

```text
/
├── apps/
│   ├── web/                 # Next.js UI: Home, Projects, Workspace, Agents, Assets, Exports, Settings, Usage
│   ├── api/                 # Fastify HTTP + WebSocket API, auth, projects, provider gateway
│   └── worker/              # BullMQ workers, DAG execution, media processing, render orchestration
├── packages/
│   ├── agents/              # YAML agent definitions, registry loader, schema validation
│   └── shared/              # Zod contracts, enums, events, typed API payloads
├── docs/                    # Architecture, runbooks, decisions, setup and safety docs
├── infra/
│   ├── docker/              # Dockerfiles and local service configuration
│   └── scripts/             # Database, storage and worker bootstrap scripts
├── .github/workflows/       # CI checks and container build workflows
├── docker-compose.yml       # Local PostgreSQL, Redis, MinIO, API, web and worker
├── pnpm-workspace.yaml
├── turbo.json
├── .env.example
├── .gitignore
└── README.md
```

The current repository's existing Vite app is preserved during this foundation phase. The Next.js app will be introduced under `apps/web`; migration happens in the frontend phase after the foundation is reviewed.

## Runtime responsibilities

| Component | Owns | Does not own |
|---|---|---|
| Web | Chat input, mode/length/language/style, project workspace, scene review, timeline, agent status | API secrets, long-running renders |
| API | Auth/session, validation, project CRUD, provider settings, job creation, WebSocket events | CPU/GPU-heavy rendering |
| Orchestrator | DAG planning, dependencies, parallel branches, retries, checkpointing | Direct browser work |
| Agent registry | Versioned YAML prompts, input/output schemas, tool allow-lists and retry policy | Credentials or executable arbitrary code |
| Worker | Agent execution, asset processing, TTS, rendering, QA, exports | User-facing session management |
| PostgreSQL | Users, projects, scenes, jobs, agent runs, assets, credits, usage | Binary media blobs |
| Redis/BullMQ | Queues, concurrency, locks, progress events, retry scheduling | Durable project records |
| S3 storage | Uploaded assets, generated images/audio, previews, chunks, final MP4 | Searchable relational metadata |

## One-script production workflow

1. API validates the script and project settings, stores the source and creates a production job.
2. Orchestrator creates a versioned DAG: analyze → split scenes → research/asset search → storyboard → narration/subtitles → scene composition → render chunks → concatenate → QA → credits/export.
3. Independent research, asset discovery, narration preparation and scene planning branches run concurrently where dependencies allow.
4. Each agent receives validated JSON, a bounded tool list and the minimum required context. Outputs are schema-checked before downstream tasks start.
5. Asset resolver accepts only approved license records. Unknown or unclear license status is blocked from final export.
6. Worker renders short draft previews first. After approval, final chunks render at 1080p and are concatenated without re-encoding when stream parameters match.
7. Progress and scene previews are persisted and emitted to the workspace. A chat edit creates a new job revision and invalidates only affected content hashes.
8. QA checks missing media, duration, frame rate, audio sync, subtitle bounds, attribution and render integrity before marking an export complete.

## Queue and rendering model

- Jobs are durable PostgreSQL records; BullMQ is the execution transport.
- A render is divided into 10-second chunks. Concurrency is limited by configured CPU/GPU capacity and provider rate limits, not an assumed fixed worker count.
- Draft preset: low resolution and frame rate for quick review. Standard and Final presets are configurable.
- Final target: 1920×1080 MP4. Use NVENC/VideoToolbox only after capability detection; otherwise use libx264.
- Retries are idempotent. Each task has a stable key derived from project revision, scene revision, agent version, provider/model and normalized input.
- ETA is an estimate based on measured throughput; 1–3 minutes for a one-minute video and 20–40 minutes for a 60-minute video are targets, not guarantees. Actual time depends on API latency, assets, worker hardware and render complexity.

## Security and licensing

- API keys are accepted by the authenticated API and encrypted at rest using envelope encryption (KMS in hosted deployments; a server-only master key for local development). Plaintext keys never go to the browser, logs, analytics or Git.
- Use signed, short-lived upload/download URLs. Enforce file size, MIME, archive and media probing limits.
- Every external or uploaded asset has source URL, author, license identifier, attribution text and verification timestamp. Unclear license = blocked from final export.
- Mixamo is treated as a user-uploaded asset source; no unofficial API scraping or API dependency is assumed. User confirms rights and terms for each uploaded file.
- Agent tools are allow-listed and scoped. YAML prompts are data, not executable code.
- User projects remain private by default. No public deployment or publication without owner approval.

## Main decisions

- Monorepo: pnpm workspaces + Turborepo.
- Web: Next.js + TypeScript + Tailwind.
- API: Fastify + TypeScript.
- Worker: Node.js + BullMQ; FFmpeg for 2D assembly; Blender/Three.js path for later 3D phase.
- Data: PostgreSQL + Prisma; Redis for queues; S3-compatible object storage (MinIO locally).
- Contracts: Zod schemas in `packages/shared`.
- Realtime: WebSocket events from API to workspace.
- Auth: email-based sign-in with secure, httpOnly sessions.
- Phase order: foundation → database → agent registry → orchestrator → frontend → rendering → setup and verification.
