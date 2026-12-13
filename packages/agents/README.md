# Agent Registry

Each agent is a versioned YAML file. Required fields: `id`, `name`, `department`, `role`, `system_prompt`, `input_schema`, `output_schema`, `tools`, `retry`, `version` and `enabled`.

The registry loader validates YAML against a shared schema at startup. Tools are allow-listed; YAML is never evaluated as code. Adding an agent means adding a validated YAML file, not editing orchestrator source.
