import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NotificationItem {
  _id: string;
  recipient: string | null;
  recipientEmail: string;
  type: 'invitation' | 'reminder' | 'completion' | 'result' | 'system';
  channel: 'email' | 'sms' | 'in-app';
  subject: string;
  body: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt: string | null;
  createdAt: string;
}

interface NotificationState {
  items: NotificationItem[];
  unreadCount: number;
}

const initialState: NotificationState = {
  items: [],
  unreadCount: 0,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<NotificationItem[]>) => {
      state.items = action.payload;
      state.unreadCount = action.payload.filter((n) => n.status === 'pending').length;
    },
    addNotification: (state, action: PayloadAction<NotificationItem>) => {
      state.items.unshift(action.payload);
      if (action.payload.status === 'pending') {
        state.unreadCount += 1;
      }
    },
    markRead: (state, action: PayloadAction<string>) => {
      const idx = state.items.findIndex((n) => n._id === action.payload);
      if (idx !== -1 && state.items[idx].status === 'pending') {
        state.items[idx].status = 'sent';
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAsRead: (state) => {
      state.items.forEach((n) => {
        n.status = 'sent';
      });
      state.unreadCount = 0;
    },
  },
});

export const { setNotifications, addNotification, markRead, markAllAsRead } = notificationSlice.actions;
export default notificationSlice.reducer;
