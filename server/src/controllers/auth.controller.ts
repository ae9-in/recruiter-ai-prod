import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Request, Response, NextFunction } from 'express';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import { User } from '../models/User.model';
import { hashEmail } from '../utils/crypto';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { logAuditEvent, AUDIT_EVENTS } from '../middleware/auditLogger';
import { loginSchema, registerSchema } from '../utils/validators';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * Register recruiter account (Admin only)
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const validatedBody = registerSchema.parse(req.body);
    const emailHash = hashEmail(validatedBody.email);

    // Check if user already exists
    const existingUser = await User.findOne({ emailHash });
    if (existingUser) {
      return sendResponse(res, 400, false, null, 'User already exists with this email');
    }

    // Set creator ID if available
    const adminActorId = (req as AuthenticatedRequest).user?.id;

    // Create user
    const newUser = await User.create({
      name: validatedBody.name,
      email: validatedBody.email,
      emailHash,
      passwordHash: await require('bcrypt').hash(validatedBody.password, 12),
      role: validatedBody.role,
      department: validatedBody.department || undefined,
      createdBy: adminActorId ? adminActorId : undefined,
    });

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.ADMIN_USER_CREATED,
      resource: 'User',
      resourceId: newUser._id.toString(),
      metadata: { role: newUser.role, emailHash },
    });

    return sendResponse(res, 201, true, { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role }, 'User registered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * User login
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { email, password, mfaCode } = loginSchema.parse(req.body);
    const emailHash = hashEmail(email);

    const user = await User.findOne({ emailHash }).populate('department');
    if (!user) {
      return sendResponse(res, 401, false, null, 'Invalid email or password');
    }

    // Check account lock status
    if (user.lockUntil && user.lockUntil > new Date()) {
      await logAuditEvent(req, {
        action: AUDIT_EVENTS.USER_ACCOUNT_LOCKED,
        resource: 'User',
        resourceId: user._id.toString(),
        metadata: { emailHash },
      });
      return sendResponse(res, 403, false, null, 'Account is temporarily locked. Try again later.');
    }

    // Verify Password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      // Increment login attempts
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 mins lock
        user.loginAttempts = 0;
      }
      await user.save();
      
      await logAuditEvent(req, {
        action: AUDIT_EVENTS.USER_LOGIN_FAILED,
        resource: 'User',
        resourceId: user._id.toString(),
        metadata: { emailHash },
      });
      return sendResponse(res, 401, false, null, 'Invalid email or password');
    }

    // Check MFA
    if (user.mfaEnabled) {
      if (!mfaCode) {
        return sendResponse(res, 200, true, { mfaRequired: true, userId: user._id }, 'MFA code required');
      }

      const verified = speakeasy.totp.verify({
        secret: user.mfaSecret || '',
        encoding: 'base32',
        token: mfaCode,
      });

      if (!verified) {
        return sendResponse(res, 401, false, null, 'Invalid MFA code');
      }
    }

    // Reset login attempts
    user.loginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();

    // Generate tokens
    const accessToken = generateAccessToken({
      id: user._id.toString(),
      role: user.role,
      department: user.department ? (user.department as any).code : undefined,
      email: user.email,
    });

    const refreshToken = generateRefreshToken(user._id.toString());

    // Save refresh token
    user.refreshTokens.push(refreshToken);
    await user.save();

    // Set HTTP-only Cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    await logAuditEvent(req, {
      actor: user._id.toString(),
      actorRole: user.role,
      action: AUDIT_EVENTS.USER_LOGIN,
      resource: 'User',
      resourceId: user._id.toString(),
    });

    return sendResponse(res, 200, true, {
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        mfaEnabled: user.mfaEnabled,
      },
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * User logout
 */
export const logout = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      // Remove token from user model records
      const user = await User.findOne({ refreshTokens: refreshToken });
      if (user) {
        user.refreshTokens = user.refreshTokens.filter((token) => token !== refreshToken);
        await user.save();
      }
    }

    res.clearCookie('refreshToken');
    return sendResponse(res, 200, true, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Token rotation / refresh endpoint
 */
export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return sendResponse(res, 401, false, null, 'Refresh token missing');
    }

    // Verify token
    let decodedPayload: any;
    try {
      decodedPayload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    } catch (e) {
      return sendResponse(res, 401, false, null, 'Invalid or expired refresh token');
    }

    const user = await User.findById(decodedPayload.id).populate('department');
    if (!user || !user.isActive || !user.refreshTokens.includes(refreshToken)) {
      return sendResponse(res, 403, false, null, 'Refresh token reuse detected or user is inactive');
    }

    // Rotate tokens
    const newAccessToken = generateAccessToken({
      id: user._id.toString(),
      role: user.role,
      department: user.department ? (user.department as any).code : undefined,
      email: user.email,
    });

    const newRefreshToken = generateRefreshToken(user._id.toString());

    // Swap token in user record
    user.refreshTokens = user.refreshTokens.filter((token) => token !== refreshToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return sendResponse(res, 200, true, { accessToken: newAccessToken }, 'Token refreshed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * MFA Setup (generate TOTP URI and secret)
 */
export const mfaSetup = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      return sendResponse(res, 404, false, null, 'User not found');
    }

    const secret = speakeasy.generateSecret({
      name: `RecruitAI:${user.email}`,
    });

    user.mfaSecret = secret.base32;
    await user.save();

    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url || '');

    return sendResponse(res, 200, true, {
      secret: secret.base32,
      qrCode: qrCodeUrl,
    }, 'MFA Setup generated');
  } catch (error) {
    next(error);
  }
};

/**
 * MFA Verification & Activation
 */
export const mfaVerify = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { code } = req.body;
    if (!code) {
      return sendResponse(res, 400, false, null, 'Code is required');
    }

    const user = await User.findById(req.user?.id);
    if (!user || !user.mfaSecret) {
      return sendResponse(res, 404, false, null, 'User setup details are missing');
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: code,
    });

    if (!verified) {
      return sendResponse(res, 400, false, null, 'Verification code is invalid');
    }

    user.mfaEnabled = true;
    await user.save();

    await logAuditEvent(req, {
      action: AUDIT_EVENTS.MFA_ENABLED,
      resource: 'User',
      resourceId: user._id.toString(),
    });

    return sendResponse(res, 200, true, { mfaEnabled: true }, 'MFA activated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get current profile (Auth Me)
 */
export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
  try {
    const user = await User.findById(req.user?.id).populate('department');
    if (!user) {
      return sendResponse(res, 404, false, null, 'User not found');
    }

    return sendResponse(res, 200, true, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      mfaEnabled: user.mfaEnabled,
    }, 'Profile fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update current profile details
 */
export const updateMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<any> => {
  try {
    const { name, profilePicture } = req.body;
    const user = await User.findById(req.user?.id);
    if (!user) {
      return sendResponse(res, 404, false, null, 'User not found');
    }

    if (name) user.name = name;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    await user.save();

    return sendResponse(res, 200, true, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePicture: user.profilePicture,
    }, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};
