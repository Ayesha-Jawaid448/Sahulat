import Notification from '../models/Notification.js';
import { emitTo } from './socket.js';

// Stores the notification in MongoDB AND pushes it live over the socket.
export async function notify(userId, { title, message, booking }) {
  const n = await Notification.create({ user: userId, title, message, booking });
  emitTo(userId, 'notification', n);
  return n;
}
