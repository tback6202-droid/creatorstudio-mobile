# AgentStudio Worker

Planned service: Node.js + TypeScript + BullMQ.

Responsibilities: DAG orchestration, agent execution, licensed asset resolution, narration/subtitle generation, draft/final rendering, chunk concatenation, QA and resumable exports.

Workers use idempotent tasks, bounded concurrency, per-provider rate limits and durable job checkpoints.
