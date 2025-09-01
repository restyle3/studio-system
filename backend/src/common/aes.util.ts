import crypto from 'crypto';

function getAesKey(): Buffer {
  const b64 = process.env.DOCS_AES_KEY;
  if (!b64) throw new Error('DOCS_AES_KEY missing (.env).');
  const key = Buffer.from(b64, 'base64');
  if (key.length !== 32) throw new Error(`DOCS_AES_KEY must be 32 bytes (got ${key.length}).`);
  return key;
}

export function encryptAesGcm(plaintext: Buffer): { iv: Buffer; tag: Buffer; ciphertext: Buffer } {
  const key = getAesKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { iv, tag, ciphertext };
}

export function decryptAesGcm(ciphertext: Buffer, iv: Buffer, tag: Buffer): Buffer {
  const key = getAesKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
