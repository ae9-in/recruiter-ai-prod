import { Schema, model, Document, Types } from 'mongoose';

export interface IEvaluation extends Document {
  interview: Types.ObjectId;
  roundNumber: number | null; // null = overall evaluation
  scores: {
    technical: number;
    communication: number;
    confidence: number;
    relevance: number;
    aptitude: number;
  };
  overallScore: number;
  recommendation: 'shortlist' | 'hold' | 'reject';
  strengths: string[];
  weaknesses: string[];
  summary: string;
  aiModel: string;
  evaluatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EvaluationSchema = new Schema<IEvaluation>(
  {
    interview: {
      type: Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
    },
    roundNumber: {
      type: Number,
      default: null, // null means overall evaluation for the whole interview
    },
    scores: {
      technical: { type: Number, required: true, min: 0, max: 100 },
      communication: { type: Number, required: true, min: 0, max: 100 },
      confidence: { type: Number, required: true, min: 0, max: 100 },
      relevance: { type: Number, required: true, min: 0, max: 100 },
      aptitude: { type: Number, required: true, min: 0, max: 100 },
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    recommendation: {
      type: String,
      enum: ['shortlist', 'hold', 'reject'],
      required: true,
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    summary: {
      type: String,
      required: true,
    },
    aiModel: {
      type: String,
      required: true,
      default: 'gpt-4o',
    },
    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Evaluation = model<IEvaluation>('Evaluation', EvaluationSchema);
export default Evaluation;
