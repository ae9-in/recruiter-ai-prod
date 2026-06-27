import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

let socketInstance: Socket | null = null;

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);

  if (!socketInstance) {
    // Rely on proxy settings to redirect websocket requests on same host
    socketInstance = io({
      autoConnect: false,
      reconnection: true,
      transports: ['websocket'],
    });
  }

  socketRef.current = socketInstance;

  useEffect(() => {
    const socket = socketRef.current;
    if (socket && !socket.connected) {
      socket.connect();
      console.log('🔌 Socket connected locally.');
    }

    return () => {
      // Keep connection persistent across page changes in interview session
    };
  }, []);

  const joinRoom = (token: string) => {
    socketRef.current?.emit('interview:join', { token });
  };

  const emitEvent = (event: string, data: any) => {
    socketRef.current?.emit(event, data);
  };

  return {
    socket: socketRef.current,
    joinRoom,
    emitEvent,
  };
};

export default useSocket;
