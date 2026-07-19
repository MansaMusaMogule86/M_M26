# Model Provider Outage

1. Mark provider degraded in Model Fabric.
2. Stop routing protected data until policy-compatible fallback is confirmed.
3. Retry idempotent work only.
4. Route to approved fallback or private Ollama.
5. Notify operators when quality, cost, or latency constraints change.
6. Reconcile duplicate or partial outputs before resuming normal routing.
