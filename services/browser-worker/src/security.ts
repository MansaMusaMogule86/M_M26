import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
function privateIp(ip: string) {
  return (
    /^10\./.test(ip) ||
    /^127\./.test(ip) ||
    /^169\.254\./.test(ip) ||
    /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip === '::1' ||
    /^fc|^fd|^fe80/.test(ip)
  );
}
export async function validatePublicUrl(raw: string) {
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only http and https are allowed');
  if (['localhost', 'localhost.localdomain'].includes(url.hostname)) throw new Error('Localhost is blocked');
  const addresses = isIP(url.hostname)
    ? [{ address: url.hostname }]
    : await lookup(url.hostname, { all: true });
  if (addresses.some((x) => privateIp(x.address))) throw new Error('Private network targets are blocked');
  return url;
}
