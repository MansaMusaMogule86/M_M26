# System Overview

```mermaid
flowchart TD
  Founder[Mansa / Founder] --> Command[Mansa Command]
  Command --> Musa[Musa Planner]
  Musa --> Council[Moguls Council]
  Council --> Runtime[Mission Orchestrator]
  Runtime --> Policy[Gbara Policy Engine]
  Policy --> Queue[Durable Queues]
  Queue --> Agents[Governed Agents]
  Agents --> Fabric[Model Fabric]
  Agents --> MCP[MCP and Tool Gateway]
  Fabric --> Models[OpenAI, Anthropic, Gemini, OpenRouter, Ollama]
  MCP --> Systems[GitHub, Browser, Deployment, Email, Calendar, Data]
  Agents --> Outcomes[Verified Outcomes]
  Outcomes --> Vault[Knowledge Vault]
  Outcomes --> Ledger[Gbara Ledger]
  Outcomes --> Twin[Company and Project Twins]
```

The web application never directly grants broad tool access to a model. Missions pass through planning, policy,
approval, task assignment, model routing, tool execution, verification, audit, and outcome recording.
