export type ObjectReference = {
  bucket: string;
  key: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  createdAt: string;
};
export interface ObjectStore {
  put(key: string, body: Uint8Array, contentType: string): Promise<ObjectReference>;
  get(key: string): Promise<Uint8Array>;
  delete(key: string): Promise<void>;
  signedUrl(key: string, expiresSeconds: number): Promise<string>;
}
export function safeObjectKey(
  organizationId: string,
  companyId: string | undefined,
  category: string,
  filename: string,
): string {
  const clean = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  return [organizationId, companyId ?? '_org', category, `${Date.now()}-${clean}`].join('/');
}
