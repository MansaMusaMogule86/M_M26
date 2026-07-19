import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
export function sha256(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex');
}
export type EncryptedEnvelope = {
  version: 1;
  algorithm: 'aes-256-gcm';
  iv: string;
  tag: string;
  ciphertext: string;
};
export function encryptEnvelope(plaintext: string, key: Buffer): EncryptedEnvelope {
  if (key.length !== 32) throw new Error('AES-256-GCM key must be 32 bytes');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return {
    version: 1,
    algorithm: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  };
}
export function decryptEnvelope(value: EncryptedEnvelope, key: Buffer): string {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(value.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(value.tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(value.ciphertext, 'base64')), decipher.final()]).toString(
    'utf8',
  );
}
