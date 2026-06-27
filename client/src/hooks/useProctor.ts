import { useEffect, useRef } from 'react';
import { useToast } from './useToast';

interface ProctorParams {
  interviewId: string;
  socket: any;
  isActive: boolean;
}

export const useProctor = ({ interviewId, socket, isActive }: ProctorParams) => {
  const { showToast } = useToast();
  const warningCountRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!isActive || !socket) return;

    // 1. Tab switch detector
    const handleVisibilityChange = () => {
      if (document.hidden) {
        const type = 'tab-switch';
        warningCountRef.current[type] = (warningCountRef.current[type] || 0) + 1;
        
        socket.emit('proctoring:event', {
          interviewId,
          type,
          timestamp: new Date().toISOString(),
        });

        showToast('Warning: Tab switch detected. This event has been logged.', 'error');
      }
    };

    // 2. Focus loss detector
    const handleBlur = () => {
      const type = 'window-blur';
      warningCountRef.current[type] = (warningCountRef.current[type] || 0) + 1;

      socket.emit('proctoring:event', {
        interviewId,
        type,
        timestamp: new Date().toISOString(),
      });

      showToast('Warning: Window lost focus. Please remain in full screen.', 'warning');
    };

    // 3. Right-click contextmenu blockade
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      showToast('Right-click is disabled during the interview.', 'info');
    };

    // 4. Keyboard shortcuts blockade (F12, DevTools, Copy/Paste restrictions)
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F12
      if (e.key === 'F12') {
        e.preventDefault();
        showToast('DevTools shortcut is blocked.', 'warning');
      }
      
      // Block Ctrl+Shift+I (inspect element)
      if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'C' || e.key === 'c')) {
        e.preventDefault();
        showToast('Developer console is disabled.', 'warning');
      }

      // Block Copy-Paste
      if (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'C' || e.key === 'V')) {
        e.preventDefault();
        showToast('Copy and Paste operations are disabled.', 'warning');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [interviewId, socket, isActive, showToast]);
};

export default useProctor;
