import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Dropdown } from '../ui/Dropdown';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { setNotifications, addNotification, markRead, markAllAsRead } from '../../store/notificationSlice';
import notificationService from '../../services/notificationService';
import { Bell, User, Settings, LogOut, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';

export const Topbar: React.FC = () => {
  const { user, logout } = useAuth();
  const dispatch = useDispatch();
  const { socket } = useSocket();
  const { items: notifications, unreadCount } = useSelector((state: RootState) => state.notifications);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch initial notifications
  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const res = await notificationService.list();
        dispatch(setNotifications(res.data));
      } catch (e) {
        console.error('Error fetching notifications:', e);
      }
    };
    fetchNotifications();
  }, [user, dispatch]);

  // Handle real-time Socket.IO notifications
  useEffect(() => {
    if (!socket || !user) return;

    socket.on('notification:new', (notification) => {
      dispatch(addNotification(notification));
    });

    return () => {
      socket.off('notification:new');
    };
  }, [socket, user, dispatch]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markRead(id);
      dispatch(markRead(id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      dispatch(markAllAsRead());
    } catch (e) {
      console.error(e);
    }
  };

  const profileDropdownItems = [
    { label: 'My Profile', onClick: () => {}, icon: <User className="w-4 h-4" /> },
    { label: 'Settings', onClick: () => {}, icon: <Settings className="w-4 h-4" /> },
    { label: 'Sign Out', onClick: logout, icon: <LogOut className="w-4 h-4" />, danger: true },
  ];

  return (
    <header className="h-16 bg-[#111827] border-b border-[#2A3347] flex items-center justify-between px-8 relative z-10 shrink-0">
      {/* Search Bar / Context Indicator */}
      <div className="flex items-center gap-3">
        <Badge status={user?.role === 'admin' ? 'invited' : 'pending'} className="capitalize">
          {user?.role} Workspace
        </Badge>
        {user?.department && (
          <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">
            Dept: {user.department.name}
          </span>
        )}
      </div>

      {/* Control Tools */}
      <div className="flex items-center gap-6">
        {/* Notifications Drawer Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications((prev) => !prev)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800/30 transition-all relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#6366F1] text-[9px] font-bold text-white shadow-[0_0_8px_#6366F1]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications List Overlay */}
          {showNotifications && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 mt-3 w-80 bg-[#111827] border border-[#2A3347] rounded-xl shadow-2xl overflow-hidden z-40 glassmorphism">
                <div className="px-4 py-3 border-b border-[#2A3347] flex items-center justify-between bg-[#1C2333]/30">
                  <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[10px] text-[#6366F1] hover:text-[#5558E3] font-bold uppercase tracking-wider transition-all"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#2A3347]/50">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500 font-medium">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n._id}
                        onClick={() => handleMarkAsRead(n._id)}
                        className={clsx(
                          'p-4 text-left cursor-pointer transition-all hover:bg-[#1C2333]/45',
                          n.status === 'pending' ? 'bg-[#6366F1]/5' : 'opacity-85'
                        )}
                      >
                        <h4 className="text-xs font-bold text-slate-200 mb-1 leading-snug">{n.subject}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{n.body}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Profile Info */}
        <Dropdown
          align="right"
          trigger={
            <div className="flex items-center gap-3 select-none">
              <Avatar name={user?.name || 'Recruiter'} />
              <div className="hidden md:flex flex-col text-left">
                <span className="text-sm font-semibold text-white leading-none">{user?.name}</span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase mt-1">
                  {user?.role}
                </span>
              </div>
            </div>
          }
          items={profileDropdownItems}
        />
      </div>
    </header>
  );
};

export default Topbar;
