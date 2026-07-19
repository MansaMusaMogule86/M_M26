import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { buildMcpServer } from './build-server.js';
const server = buildMcpServer();
await server.connect(new StdioServerTransport());
