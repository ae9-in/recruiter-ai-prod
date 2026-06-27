import { Schema, model, Document, Types } from 'mongoose';
import { encrypt, decrypt } from '../utils/crypto';

export interface IProctoringFlag {
  type: 'tab-switch' | 'face-not-detected' | 'multiple-faces' | 'window-blur';
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
}

export interface IInterviewRoundState {
  roundNumber: number;
  status: 'pending' | 'in-progress' | 'completed';
  startedAt: Date | null;
  completedAt: Date | null;
  assignedQuestions: Types.ObjectId[];
  responses: Types.ObjectId[];
  evaluation: Types.ObjectId | null;
}

export interface IInterview extends Document {
  candidate: Types.ObjectId;
  job: Types.ObjectId;
  template: Types.ObjectId;
  scheduledAt: Date;
  expiresAt: Date;
  status: 'invited' | 'pending' | 'in-progress' | 'completed' | 'expired' | 'cancelled';
  invitationToken: string;
  invitationSentAt: Date | null;
  reminderSentAt: Date | null;
  currentRound: number;
  rounds: IInterviewRoundState[];
  recordingUrl: string | null;
  transcriptUrl: string | null;
  proctoringFlags: IProctoringFlag[];
  overallEvaluation: Types.ObjectId | null;
  recruiterFeedback: string | null;
  recruiterDecision: 'shortlist' | 'hold' | 'reject' | null;
  recruiterDecidedBy: Types.ObjectId | null;
  recruiterDecidedAt: Date | null;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProctoringFlagSchema = new Schema<IProctoringFlag>({
  type: {
    type: String,
    enum: ['tab-switch', 'face-not-detected', 'multiple-faces', 'window-blur'],
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true,
  },
});

const InterviewRoundStateSchema = new Schema<IInterviewRoundState>({
  roundNumber: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending',
  },
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  assignedQuestions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
  responses: [{ type: Schema.Types.ObjectId, ref: 'Response' }],
  evaluation: { type: Schema.Types.ObjectId, ref: 'Evaluation', default: null },
});

const InterviewSchema = new Schema<IInterview>(
  {
    candidate: {
      type: Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
    },
    job: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    template: {
      type: Schema.Types.ObjectId,
      ref: 'Template',
      required: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['invited', 'pending', 'in-progress', 'completed', 'expired', 'cancelled'],
      default: 'invited',
    },
    invitationToken: {
      type: String,
      required: true,
    },
    invitationSentAt: {
      type: Date,
      default: null,
    },
    reminderSentAt: {
      type: Date,
      default: null,
    },
    currentRound: {
      type: Number,
      default: 1,
    },
    rounds: {
      type: [InterviewRoundStateSchema],
      default: [],
    },
    recordingUrl: {
      type: String,
      default: null,
      get: decrypt,
      set: encrypt,
    },
    transcriptUrl: {
      type: String,
      default: null,
    },
    proctoringFlags: {
      type: [ProctoringFlagSchema],
      default: [],
    },
    overallEvaluation: {
      type: Schema.Types.ObjectId,
      ref: 'Evaluation',
      default: null,
    },
    recruiterFeedback: {
      type: String,
      default: null,
    },
    recruiterDecision: {
      type: String,
      enum: ['shortlist', 'hold', 'reject'],
      default: null,
    },
    recruiterDecidedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    recruiterDecidedAt: {
      type: Date,
      default: null,
    },
    ipAddress: {
      type: String,
      required: true,
      get: decrypt,
      set: encrypt,
    },
    userAgent: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

export const Interview = model<IInterview>('Interview', InterviewSchema);
export default Interview;
