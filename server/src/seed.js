import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Service from './models/Service.js';
import Booking from './models/Booking.js';
import BookingHistory from './models/BookingHistory.js';
import Payment from './models/Payment.js';
import Counter from './models/Counter.js';
import Notification from './models/Notification.js';

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sahulat';
const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
let mongoHost;
try { mongoHost = new URL(mongoUri).hostname; } catch {}
if (!localHosts.has(mongoHost) && process.env.ALLOW_SEED_WIPE !== 'true') {
  console.error('Refusing to seed a non-local MongoDB database because seeding deletes existing data. Set ALLOW_SEED_WIPE=true only for a disposable database.');
  process.exit(1);
}

await connectDB();
await Promise.all([User, Service, Booking, Payment, Counter, Notification].map((m) => m.deleteMany({})));
await BookingHistory.collection.deleteMany({}); // bypass the immutability guard (seed only)

const hash = (p) => bcrypt.hash(p, 10);
const pw = { admin: await hash('Admin@123'), customer: await hash('Customer@123'), provider: await hash('Provider@123') };

const [admin, c1, c2, p1, p2, p3, p4] = await User.create([
  { name: 'Sahulat Admin', email: 'admin@sahulat.pk', password: pw.admin, role: 'admin' },
  { name: 'Ayesha Customer', email: 'customer@sahulat.pk', password: pw.customer, role: 'customer', walletBalance: 8000 },
  { name: 'Bilal Customer', email: 'customer2@sahulat.pk', password: pw.customer, role: 'customer', walletBalance: 3000 },
  { name: 'Usman Electrician', email: 'provider@sahulat.pk', password: pw.provider, role: 'provider', provider: { status: 'verified', category: 'Home Services', area: 'DHA', bio: 'Electrician and AC technician, 8 years experience.' } },
  { name: 'Dr. Sana Khan', email: 'provider2@sahulat.pk', password: pw.provider, role: 'provider', provider: { status: 'verified', category: 'Health', area: 'Clifton', bio: 'General physician, home visits.' } },
  { name: 'Hira Tutor', email: 'provider3@sahulat.pk', password: pw.provider, role: 'provider', provider: { status: 'pending', category: 'Tutoring', area: 'Gulshan-e-Iqbal', bio: 'Math and Physics tutor for O/A levels.' } },
  { name: 'Kamran Cleaner', email: 'provider4@sahulat.pk', password: pw.provider, role: 'provider', provider: { status: 'verified', category: 'Home Services', area: 'Gulshan-e-Iqbal', bio: 'Deep cleaning and plumbing.' } },
]);

const services = await Service.create([
  { name: 'Electrician visit', category: 'Home Services', price: 1500, description: 'Wiring, fans, switches' },
  { name: 'AC service', category: 'Home Services', price: 3000, description: 'Cleaning and gas check' },
  { name: 'Plumber visit', category: 'Home Services', price: 1200, description: 'Leaks, taps, drains' },
  { name: 'Home deep cleaning', category: 'Home Services', price: 4500, description: 'Full house cleaning' },
  { name: 'Doctor home visit', category: 'Health', price: 2500, description: 'General physician checkup' },
  { name: 'Lab sample pickup', category: 'Health', price: 900, description: 'Blood test sample at home' },
  { name: 'Math tutor (1 hour)', category: 'Tutoring', price: 1000, description: 'Private tutoring session' },
]);
const S = Object.fromEntries(services.map((s) => [s.name, s]));

const FLOW = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];
let n = 0;
async function booking(customer, provider, service, area, status, paid, daysAgo) {
  n += 1;
  const createdAt = new Date(Date.now() - daysAgo * 864e5);
  const b = await Booking.create({
    trackingNo: `SH-2026-${String(n).padStart(4, '0')}`,
    customer: customer._id, provider: provider._id, service: service._id,
    serviceName: service.name, category: service.category, price: service.price,
    area, address: `House ${10 + n}, Street ${n}, ${area}, Karachi`,
    scheduledAt: new Date(createdAt.getTime() + 864e5), status, paid, createdAt,
  });
  const steps = status === 'Cancelled' ? ['Requested', 'Cancelled'] : FLOW.slice(0, FLOW.indexOf(status) + 1);
  for (const [i, s] of steps.entries())
    await BookingHistory.create({ booking: b._id, status: s, changedBy: s === 'Requested' || s === 'Cancelled' ? customer._id : provider._id, createdAt: new Date(createdAt.getTime() + i * 36e5) });
  if (paid) await Payment.create({ user: customer._id, booking: b._id, amount: service.price, idempotencyKey: `seed-${n}`, receiptNo: `RC-SEED${n}`, status: 'success' });
}

await booking(c1, p1, S['Electrician visit'], 'DHA', 'Completed', true, 9);
await booking(c1, p1, S['AC service'], 'DHA', 'Completed', true, 6);
await booking(c2, p4, S['Home deep cleaning'], 'Gulshan-e-Iqbal', 'Completed', true, 5);
await booking(c2, p2, S['Doctor home visit'], 'Clifton', 'In Progress', true, 2);
await booking(c1, p2, S['Lab sample pickup'], 'Clifton', 'On the way', false, 1);
await booking(c2, p4, S['Plumber visit'], 'Gulshan-e-Iqbal', 'Accepted', false, 1);
await booking(c1, p1, S['Electrician visit'], 'DHA', 'Requested', false, 0);
await booking(c2, p1, S['AC service'], 'Clifton', 'Cancelled', false, 4);
await Counter.updateOne({ _id: 'booking-2026' }, { $set: { seq: n } }, { upsert: true });

console.log(`Seeded. ${n} bookings.\n
admin     admin@sahulat.pk      Admin@123
customer  customer@sahulat.pk   Customer@123   (wallet Rs 8,000)
customer  customer2@sahulat.pk  Customer@123
provider  provider@sahulat.pk   Provider@123   (verified, Home Services)
provider  provider2@sahulat.pk  Provider@123   (verified, Health)
provider  provider3@sahulat.pk  Provider@123   (PENDING - verify as admin)
provider  provider4@sahulat.pk  Provider@123   (verified, Home Services)`);
await mongoose.disconnect();
