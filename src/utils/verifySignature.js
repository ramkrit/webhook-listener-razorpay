import crypto from 'crypto';

const SHARED_SECRET = process.env.SHARED_SECRET || 'test_secret';

/**
 * Compute HMAC SHA256 of the raw request body with the shared secret.
 * Returns hex string.
 */
export function computeSignature(rawBodyBuffer) {
  return crypto.createHmac('sha256', SHARED_SECRET).update(rawBodyBuffer).digest('hex');
}

/**
 * Perform timing-safe comparison of provided vs expected signatures.
 */
export function verifySignature(provided, expected) {
  const a = Buffer.from(provided || '', 'utf8');
  const b = Buffer.from(expected || '', 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
