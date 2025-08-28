import { createCipheriv, createDecipheriv } from 'node:crypto';

// IMPORTANT: These should be stored securely in environment variables.
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const IV = process.env.ENCRYPTION_IV;

if (!ENCRYPTION_KEY || !IV) {
  throw new Error('ENCRYPTION_KEY and ENCRYPTION_IV must be set in the environment variables.');
}

if (ENCRYPTION_KEY.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be 32 bytes (256 bits) for AES-256.');
}

if (IV.length !== 16) {
    throw new Error('ENCRYPTION_IV must be 16 bytes for AES-256-CBC.');
}


const ALGORITHM = 'aes-256-cbc';

export function encrypt(text: string): string {
  if (!text) {
    return text;
  }
  const cipher = createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), Buffer.from(IV));
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

export function decrypt(encryptedText: string): string {
  if (!encryptedText) {
    return encryptedText;
  }
  try {
    const decipher = createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), Buffer.from(IV));
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Decryption failed:', error);
    // Return the original encrypted text or handle the error as needed
    return encryptedText;
  }
}
