import { Schema, model, Document, Types } from 'mongoose';
import { encrypt, decrypt } from '../utils/crypto';

export interface ICandidate extends Document {
  name: string;
  email: string;
  emailHash: string;
  phone: string;
  resumeUrl: string;
  resumeParsedData: {
    skills: string[];
    experience: { company: string; role: string; years: number }[];
    education: { institution: string; degree: string; year: number }[];
    summary: string;
  };
  linkedinUrl: string | null;
  assignedJobs: Types.ObjectId[];
  registeredBy: Types.ObjectId;
  verificationToken: string | null;
  isVerified: boolean;
  identityVerified: boolean;
  identityDoc: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const CandidateSchema = new Schema<ICandidate>(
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
    phone: {
      type: String,
      required: true,
      get: decrypt,
      set: encrypt,
    },
    resumeUrl: {
      type: String,
      required: true,
      get: decrypt,
      set: encrypt,
    },
    resumeParsedData: {
      skills: { type: [String], default: [] },
      experience: [
        {
          company: String,
          role: String,
          years: Number,
        },
      ],
      education: [
        {
          institution: String,
          degree: String,
          year: Number,
        },
      ],
      summary: { type: String, default: '' },
    },
    linkedinUrl: {
      type: String,
      default: null,
    },
    assignedJobs: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Job',
      },
    ],
    registeredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    verificationToken: {
      type: String,
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    identityVerified: {
      type: Boolean,
      default: false,
    },
    identityDoc: {
      type: String,
      default: null,
      get: decrypt,
      set: encrypt,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

export const Candidate = model<ICandidate>('Candidate', CandidateSchema);
export default Candidate;
