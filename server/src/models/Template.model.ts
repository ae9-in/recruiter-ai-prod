import { Schema, model, Document, Types } from 'mongoose';

export interface ITemplateRound {
  roundNumber: number;
  name: string;
  questionCategories: ('technical' | 'hr' | 'aptitude' | 'communication' | 'situational')[];
  questionCount: number;
  randomize: boolean;
  questions: Types.ObjectId[];
  timeLimitMinutes: number;
}

export interface ITemplate extends Document {
  name: string;
  role: string;
  department: Types.ObjectId;
  rounds: ITemplateRound[];
  evaluationCriteria: {
    technical: number;
    communication: number;
    confidence: number;
    relevance: number;
    aptitude: number;
  };
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateRoundSchema = new Schema<ITemplateRound>({
  roundNumber: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  questionCategories: {
    type: [String],
    enum: ['technical', 'hr', 'aptitude', 'communication', 'situational'],
    required: true,
  },
  questionCount: {
    type: Number,
    required: true,
    default: 5,
  },
  randomize: {
    type: Boolean,
    default: true,
  },
  questions: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Question',
    },
  ],
  timeLimitMinutes: {
    type: Number,
    required: true,
    default: 15,
  },
});

const TemplateSchema = new Schema<ITemplate>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    rounds: {
      type: [TemplateRoundSchema],
      default: [],
    },
    evaluationCriteria: {
      technical: { type: Number, default: 40 },
      communication: { type: Number, default: 30 },
      confidence: { type: Number, default: 15 },
      relevance: { type: Number, default: 10 },
      aptitude: { type: Number, default: 5 },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Template = model<ITemplate>('Template', TemplateSchema);
export default Template;
