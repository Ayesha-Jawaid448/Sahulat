import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' },
  });

  // Socket handshake must carry a valid JWT
  io.use(async (socket, next) => {
    try {
      const payload = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select('_id role');
      if (!user) throw new Error('no user');
      socket.user = user;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  // Each user joins a private room -> events only reach the right person
  io.on('connection', (socket) => socket.join(`user:${socket.user._id}`));
  return io;
}

export const emitTo = (userId, event, payload) => io?.to(`user:${userId}`).emit(event, payload);
