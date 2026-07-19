# MCP Integration Plan

MCP is the standardized tool boundary, not the orchestration brain.

Start with the internal MOGULS MCP gateway, GitHub in read-only mode, Playwright in isolated headless mode, a
filesystem server restricted to explicit roots, and a read-only PostgreSQL inspection server. Add Vercel,
Supabase, Gmail, Calendar, Figma, Sentry, and other servers only after scoping permissions.

The internal gateway exposes company, project, mission, approval, agent, outcome, and knowledge tools. Remote MCP
uses Streamable HTTP. Local coding clients may use stdio.
