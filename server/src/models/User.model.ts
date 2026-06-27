import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcrypt';
import { encrypt, decrypt } from '../utils/crypto';

export interface IUser extends Document {
  name: string;
  email: string;
  emailHash: string;
  passwordHash: string;
  role: 'admin' | 'recruiter';
  department?: Types.ObjectId;
  isActive: boolean;
  mfaEnabled: boolean;
  mfaSecret: string | null;
  lastLogin: Date | null;
  loginAttempts: number;
  lockUntil: Date | null;
  refreshTokens: string[];
  profilePicture: string | null;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      get: decrypt,
      set: encrypt,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      get: decrypt,
      set: encrypt,
    },
    emailHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'recruiter'],
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    mfaEnabled: {
      type: Boolean,
      default: false,
    },
    mfaSecret: {
      type: String,
      default: null,
      get: decrypt,
      set: encrypt,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    loginAttempts: {
      type: Number,
      required: true,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    refreshTokens: {
      type: [String],
      default: [],
    },
    profilePicture: {
      type: String,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

// Method to verify passwords
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = model<IUser>('User', UserSchema);
export default User;
