# Phase 1 — Foundation acceptance checklist

Phase 1 is a documentation and repository-structure milestone. It is not yet a runnable AgentStudio deployment.

- [x] Add architecture and system flow diagram.
- [x] Define monorepo service/package boundaries.
- [x] Add workspace directory placeholders for web, API, worker, agents and shared contracts.
- [x] Document the 2D-first workflow and later 3D phase.
- [x] Document queueing, chunk rendering, caching/idempotency, progress and resume strategy.
- [x] Document API-key encryption boundary and license/attribution gate.
- [x] Add local environment variable names without real secrets.
- [x] Extend ignore rules for local secrets, media and build output.
- [ ] Owner reviews architecture and confirms product naming and direction.
- [ ] Phase 2: implement PostgreSQL schema and migrations.
- [ ] Add CI and runtime smoke tests as implementation becomes executable.

## Verification notes

The repository's existing Vite app has deliberately not been replaced. The new monorepo directories currently contain service-boundary READMEs only. No database, queue, auth, provider connection or video renderer is claimed as implemented or tested in this phase.
