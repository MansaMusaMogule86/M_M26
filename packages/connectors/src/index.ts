export type ConnectorDefinition = {
  key: string;
  category:
    | 'source_control'
    | 'deployment'
    | 'finance'
    | 'communication'
    | 'analytics'
    | 'identity'
    | 'storage'
    | 'model'
    | 'other';
  auth: 'oauth2' | 'api_key' | 'service_account' | 'token' | 'none';
  supportsWebhooks: boolean;
  defaultReadOnly: boolean;
};
export const connectorCatalog: ConnectorDefinition[] = [
  {
    key: 'github',
    category: 'source_control',
    auth: 'oauth2',
    supportsWebhooks: true,
    defaultReadOnly: true,
  },
  {
    key: 'gitlab',
    category: 'source_control',
    auth: 'oauth2',
    supportsWebhooks: true,
    defaultReadOnly: true,
  },
  { key: 'vercel', category: 'deployment', auth: 'token', supportsWebhooks: true, defaultReadOnly: true },
  {
    key: 'supabase',
    category: 'storage',
    auth: 'service_account',
    supportsWebhooks: true,
    defaultReadOnly: true,
  },
  { key: 'stripe', category: 'finance', auth: 'api_key', supportsWebhooks: true, defaultReadOnly: true },
  { key: 'gmail', category: 'communication', auth: 'oauth2', supportsWebhooks: true, defaultReadOnly: true },
  {
    key: 'google-calendar',
    category: 'communication',
    auth: 'oauth2',
    supportsWebhooks: true,
    defaultReadOnly: true,
  },
  { key: 'sentry', category: 'analytics', auth: 'token', supportsWebhooks: true, defaultReadOnly: true },
];
export function getConnector(key: string) {
  const x = connectorCatalog.find((c) => c.key === key);
  if (!x) throw new Error(`Unknown connector: ${key}`);
  return x;
}
