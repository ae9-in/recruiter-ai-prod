import { Schema, model, Document, Types } from 'mongoose';
import { encrypt, decrypt } from '../utils/crypto';

export interface IResponse extends Document {
  interview: Types.ObjectId;
  question: Types.ObjectId;
  roundNumber: number;
  answerType: 'video' | 'audio' | 'text';
  answerUrl: string | null;
  answerText: string | null;
  timeTakenSeconds: number;
  aiTranscript: string | null;
  followUpTriggered: boolean;
  followUpQuestion: string | null;
  followUpAnswerText: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ResponseSchema = new Schema<IResponse>(
  {
    interview: {
      type: Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
    },
    question: {
      type: Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
    },
    answerType: {
      type: String,
      enum: ['video', 'audio', 'text'],
      required: true,
    },
    answerUrl: {
      type: String,
      default: null,
      get: decrypt,
      set: encrypt,
    },
    answerText: {
      type: String,
      default: null,
    },
    timeTakenSeconds: {
      type: Number,
      required: true,
    },
    aiTranscript: {
      type: String,
      default: null,
    },
    followUpTriggered: {
      type: Boolean,
      default: false,
    },
    followUpQuestion: {
      type: String,
      default: null,
    },
    followUpAnswerText: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

export const Response = model<IResponse>('Response', ResponseSchema);
export default Response;
