import crypto from 'crypto';
import { env } from '../config/env';

// Derive exactly 32 bytes for AES-256 key from config key to be safe
const getDerivedKey = (): Buffer => {
  return crypto.createHash('sha256').update(env.AES_ENCRYPTION_KEY).digest();
};

/**
 * Encrypt text using AES-256-GCM
 */
export const encrypt = (text: string): string => {
  if (!text) return '';
  try {
    const key = getDerivedKey();
    const iv = crypto.randomBytes(12); // Standard IV size for GCM is 12 bytes
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag().toString('hex');

    // Return combination: iv:authTag:encryptedHex
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  } catch (error) {
    console.error('Encryption failed:', error);
    return text;
  }
};

/**
 * Decrypt text using AES-256-GCM
 */
export const decrypt = (cipherText: string): string => {
  if (!cipherText) return '';
  
  // If text does not contain our delimiter format, assume it is plain text
  if (!cipherText.includes(':')) {
    return cipherText;
  }

  try {
    const key = getDerivedKey();
    const parts = cipherText.split(':');
    if (parts.length !== 3) return cipherText;

    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    // Return original cipherText as fallback to avoid crashing pages on bad inputs
    return cipherText;
  }
};

/**
 * SHA-256 Hash for search queries on encrypted fields (blind index)
 */
export const hashEmail = (email: string): string => {
  if (!email) return '';
  return crypto
    .createHash('sha256')
    .update(email.trim().toLowerCase())
    .digest('hex');
};

