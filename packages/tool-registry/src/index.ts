import { z } from 'zod';
export const toolManifestSchema = z.object({
  key: z.string(),
  name: z.string(),
  transport: z.enum(['mcp_stdio', 'mcp_http', 'rest', 'webhook', 'internal']),
  endpoint: z.string().optional(),
  description: z.string(),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']),
  readOnly: z.boolean().default(true),
  permissions: z.array(z.string()).default([]),
  sideEffects: z.array(z.string()).default([]),
  dataClassifications: z
    .array(z.enum(['public', 'internal', 'confidential', 'regulated']))
    .default(['public', 'internal']),
  requiresApproval: z.boolean().default(false),
});
export type ToolManifest = z.infer<typeof toolManifestSchema>;
export function mayUse(tool: ToolManifest, permissionSet: Set<string>): boolean {
  return tool.permissions.every((permission) => permissionSet.has(permission));
}
