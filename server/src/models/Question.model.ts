import { Schema, model, Document, Types } from 'mongoose';

export interface IQuestion extends Document {
  text: string;
  category: 'technical' | 'hr' | 'aptitude' | 'communication' | 'situational';
  difficulty: 'easy' | 'medium' | 'hard';
  jobRoles: string[];
  expectedAnswer: string | null;
  followUps: string[];
  timeLimitSeconds: number;
  createdBy: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['technical', 'hr', 'aptitude', 'communication', 'situational'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    jobRoles: {
      type: [String],
      default: [],
    },
    expectedAnswer: {
      type: String,
      default: null,
    },
    followUps: {
      type: [String],
      default: [],
    },
    timeLimitSeconds: {
      type: Number,
      required: true,
      default: 60,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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

export const Question = model<IQuestion>('Question', QuestionSchema);
export default Question;
