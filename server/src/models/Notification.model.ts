import { Schema, model, Document, Types } from 'mongoose';

export interface INotification extends Document {
  recipient: Types.ObjectId | null; // null for candidates
  recipientEmail: string;
  type: 'invitation' | 'reminder' | 'completion' | 'result' | 'system';
  channel: 'email' | 'sms' | 'in-app';
  subject: string;
  body: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt: Date | null;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    recipientEmail: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['invitation', 'reminder', 'completion', 'result', 'system'],
      required: true,
    },
    channel: {
      type: String,
      enum: ['email', 'sms', 'in-app'],
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'sent', 'failed'],
      default: 'pending',
    },
    sentAt: {
      type: Date,
      default: null,
    },
    metadata: {
      type: Schema.Types.Map,
      of: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

export const Notification = model<INotification>('Notification', NotificationSchema);
export default Notification;
