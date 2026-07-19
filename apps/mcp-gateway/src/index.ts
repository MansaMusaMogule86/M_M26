import '@moguls/config/load-env';
import type { Request, Response } from 'express';
import { createMcpExpressApp } from '@modelcontextprotocol/sdk/server/express.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { StreamableHTTPServerTransportOptions } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import { buildMcpServer } from './build-server.js';
const app = createMcpExpressApp({ host: process.env.HOST ?? '0.0.0.0' });
app.use((req, res, next) => {
  if (req.path === '/health') return next();
  const expected = process.env.MCP_BEARER_TOKEN;
  if (expected && req.headers.authorization !== `Bearer ${expected}`)
    return res.status(401).json({ error: 'unauthorized' });
  next();
});
app.get('/health', (_req, res) =>
  res.json({ service: 'mcp-gateway', status: 'ok', time: new Date().toISOString() }),
);
app.post('/mcp', async (req: Request, res: Response) => {
  const server = buildMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  } as unknown as StreamableHTTPServerTransportOptions);
  try {
    await server.connect(transport as Transport);
    await transport.handleRequest(req, res, req.body);
    res.on('close', () => {
      void transport.close();
      void server.close();
    });
  } catch (error) {
    if (!res.headersSent)
      res.status(500).json({
        jsonrpc: '2.0',
        error: { code: -32603, message: error instanceof Error ? error.message : String(error) },
        id: null,
      });
  }
});
app.get('/mcp', (_req, res) => res.status(405).json({ error: 'Method not allowed' }));
app.delete('/mcp', (_req, res) => res.status(405).json({ error: 'Method not allowed' }));
const port = Number(process.env.PORT ?? 4100);
app.listen(port, process.env.HOST ?? '0.0.0.0', () => console.log(`MOGULS MCP gateway listening on ${port}`));
