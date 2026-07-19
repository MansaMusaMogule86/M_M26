# ADR 0002: PostgreSQL as System of Record

Status: accepted.

Use PostgreSQL with Row Level Security as the canonical transactional store. Start with pgvector. Introduce a dedicated graph database only after measured graph workloads justify operational complexity.
