import { Schema, model, Document, Types } from 'mongoose';
import { encrypt, decrypt } from '../utils/crypto';

export interface IAuditLog extends Document {
  actor: Types.ObjectId | null; // null represents System or Candidate without auth session
  actorRole: string;
  action: string;
  resource: string;
  resourceId: Types.ObjectId | null;
  metadata: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    actorRole: {
      type: String,
      required: true,
      default: 'system',
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    resource: {
      type: String,
      required: true,
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    metadata: {
      type: Schema.Types.Map,
      of: Schema.Types.Mixed,
      default: {},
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
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false, // We rely on our custom timestamp field
    toJSON: { getters: true },
    toObject: { getters: true },
  }
);

export const AuditLog = model<IAuditLog>('AuditLog', AuditLogSchema);
export default AuditLog;
