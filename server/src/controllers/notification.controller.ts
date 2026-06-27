import { Request, Response, NextFunction } from 'express';
import { Notification } from '../models/Notification.model';
import sendResponse from '../utils/responseHelper';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

/**
 * List active in-app notifications for the logged-in user
 */
export const listMyNotifications = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const userId = req.user?.id;
    const notifications = await Notification.find({
      recipient: userId,
      channel: 'in-app',
    }).sort({ createdAt: -1 });

    return sendResponse(res, 200, true, notifications, 'Notifications list retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Mark a specific notification as read
 */
export const markAsRead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: userId },
      { status: 'sent', sentAt: new Date() }, // using sent as read status indicator
      { new: true }
    );

    if (!notification) {
      return sendResponse(res, 404, false, null, 'Notification not found');
    }

    return sendResponse(res, 200, true, notification, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all user notifications as read
 */
export const markAllRead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const userId = req.user?.id;

    await Notification.updateMany(
      { recipient: userId, channel: 'in-app', status: 'pending' },
      { status: 'sent', sentAt: new Date() }
    );

    return sendResponse(res, 200, true, null, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

/**
 * Full notification log history (Admin only)
 */
export const listNotificationHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const history = await Notification.find().sort({ createdAt: -1 });
    return sendResponse(res, 200, true, history, 'Full notification history retrieved');
  } catch (error) {
    next(error);
  }
};
