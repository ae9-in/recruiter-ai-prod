import { Schema, model, Document, Types } from 'mongoose';

export interface IJob extends Document {
  title: string;
  department: Types.ObjectId;
  description: string;
  requirements: string[];
  experienceLevel: 'intern' | 'junior' | 'mid' | 'senior' | 'lead';
  type: 'full-time' | 'part-time' | 'contract' | 'remote';
  status: 'open' | 'closed' | 'on-hold';
  createdBy: Types.ObjectId;
  template: Types.ObjectId;
  interviewRounds: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirements: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['intern', 'junior', 'mid', 'senior', 'lead'],
      required: true,
    },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'remote'],
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'on-hold'],
      default: 'open',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    template: {
      type: Schema.Types.ObjectId,
      ref: 'Template',
      required: true,
    },
    interviewRounds: {
      type: Number,
      required: true,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Job = model<IJob>('Job', JobSchema);
export default Job;
