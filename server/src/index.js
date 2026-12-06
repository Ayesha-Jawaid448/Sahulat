import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';
import { initSocket } from './utils/socket.js';
import { notFound, errorHandler } from './middleware/error.js';
import auth from './routes/auth.js';
import providers from './routes/providers.js';
import services from './routes/services.js';
import bookings from './routes/bookings.js';
import notifications from './routes/notifications.js';
import wallet from './routes/wallet.js';
import admin from './routes/admin.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Copy .env.example to .env');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/providers', providers);
app.use('/api/services', services);
app.use('/api/bookings', bookings);
app.use('/api/notifications', notifications);
app.use('/api/wallet', wallet);
app.use('/api/admin', admin);
app.use(notFound);
app.use(errorHandler);

const server = http.createServer(app);
initSocket(server);

const port = process.env.PORT || 5000;
connectDB()
  .then(() => server.listen(port, () => console.log(`Sahulat API running on http://localhost:${port}`)))
  .catch((e) => {
    console.error('Could not connect to MongoDB:', e.message);
    process.exit(1);
  });
