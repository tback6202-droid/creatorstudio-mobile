# AgentStudio API

Planned service: Fastify + TypeScript.

Responsibilities: email authentication, project and scene APIs, encrypted provider settings, job creation, asset metadata, export delivery and WebSocket progress events.

Long-running agent and render work is delegated to BullMQ workers. API handlers validate all input and never run FFmpeg/Blender inline.
