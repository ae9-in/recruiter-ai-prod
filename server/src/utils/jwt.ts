import jwt from 'jsonwebtoken';
import { env } from '../config/env';

interface TokenUserPayload {
  id: string;
  role: string;
  department?: string;
  email: string;
}

/**
 * Generate a short-lived access token (15 mins by default)
 */
export const generateAccessToken = (user: TokenUserPayload): string => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      department: user.department,
      email: user.email,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRY as any }
  );
};

/**
 * Generate a long-lived refresh token (7 days by default)
 */
export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ id: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY as any,
  });
};

/**
 * Generate a signed candidate interview invitation token
 */
export const generateInvitationToken = (
  interviewId: string,
  candidateId: string,
  expiresAt: Date
): string => {
  const payload = {
    interviewId,
    candidateId,
    role: 'candidate',
  };

  const expSeconds = Math.floor(expiresAt.getTime() / 1000);

  // If private key is not configured, fall back to symmetric signing using JWT_ACCESS_SECRET
  if (env.JWT_INVITATION_PRIVATE_KEY === 'mock-private-key' || !env.JWT_INVITATION_PRIVATE_KEY) {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresAt: expSeconds,
    } as any);
  }

  try {
    return jwt.sign(payload, env.JWT_INVITATION_PRIVATE_KEY.replace(/\\n/g, '\n'), {
      algorithm: 'RS256',
      expiresIn: Math.max(0, expSeconds - Math.floor(Date.now() / 1000)),
    });
  } catch (error) {
    // If RS256 signature fails due to certificate format issues, fallback to access secret
    console.warn('⚠️ RS256 private key signing failed. Falling back to symmetric HS256.');
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: Math.max(0, expSeconds - Math.floor(Date.now() / 1000)),
    });
  }
};
