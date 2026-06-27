import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { handleInterviewSocket, setIoInstance } from './interviewSocket';
import { env } from '../config/env';

/**
 * Bootstraps Socket.IO server attachment
 */
export const initSocketServer = (server: HttpServer): Server => {
  const io = new Server(server, {
    cors: {
      origin: [env.CLIENT_URL, 'http://localhost:5173'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
    maxHttpBufferSize: 1e7, // 10MB chunk capacity for video uploads
  });

  setIoInstance(io);

  io.on('connection', (socket) => {
    handleInterviewSocket(io, socket);
  });

  console.log('🔌 Socket.IO server initialized.');
  return io;
};

export default initSocketServer;
