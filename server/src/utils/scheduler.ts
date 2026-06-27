import cron from 'node-cron';
import { Interview } from '../models/Interview.model';
import { logAuditEvent } from '../middleware/auditLogger';

/**
 * Initialize background cron scheduler
 */
export const initScheduler = (): void => {
  // Run every hour: '0 * * * *'
  cron.schedule('0 * * * *', async () => {
    console.log('⏰ Running background scheduler tasks...');
    await checkExpiredInterviews();
    await checkPendingReminders();
  });
  console.log('⏰ Background task scheduler initialized.');
};

/**
 * Mark expired interviews
 */
const checkExpiredInterviews = async (): Promise<void> => {
  try {
    const now = new Date();
    // Find all interviews past their expiration date that aren't completed, cancelled, or expired
    const expiredInterviews = await Interview.find({
      expiresAt: { $lt: now },
      status: { $in: ['invited', 'pending', 'in-progress'] },
    });

    if (expiredInterviews.length > 0) {
      console.log(`⏰ Found ${expiredInterviews.length} expired interviews.`);
      for (const interview of expiredInterviews) {
        interview.status = 'expired';
        await interview.save();

        await logAuditEvent(null, {
          action: 'INTERVIEW_EXPIRED',
          resource: 'Interview',
          resourceId: interview._id.toString(),
          metadata: {
            candidateId: interview.candidate,
            expiredAt: interview.expiresAt,
          },
        });
      }
    }
  } catch (error) {
    console.error('❌ Error checking expired interviews in cron:', error);
  }
};

/**
 * Send reminders to candidates 24 hours prior to expiry
 */
const checkPendingReminders = async (): Promise<void> => {
  try {
    const now = new Date();
    const targetMin = new Date(now.getTime() + 23 * 60 * 60 * 1000);
    const targetMax = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    // Find candidates whose interview expires in ~24h and haven't received a reminder
    const pendingReminders = await Interview.find({
      expiresAt: { $gte: targetMin, $lte: targetMax },
      reminderSentAt: null,
      status: { $in: ['invited', 'pending'] },
    });

    if (pendingReminders.length > 0) {
      console.log(`⏰ Found ${pendingReminders.length} candidates needing reminders.`);
      for (const interview of pendingReminders) {
        // Send email/SMS triggers would go here
        interview.reminderSentAt = new Date();
        await interview.save();

        console.log(`✉️ Reminder recorded for interview: ${interview._id}`);
      }
    }
  } catch (error) {
    console.error('❌ Error sending reminders in cron:', error);
  }
};
