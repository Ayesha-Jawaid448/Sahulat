import mongoose from 'mongoose';

export const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

const schema = new mongoose.Schema(
  {
    trackingNo: { type: String, unique: true, required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    serviceName: String,
    category: String,
    area: String,
    address: String,
    scheduledAt: Date,
    notes: String,
    price: { type: Number, required: true },
    status: { type: String, enum: STATUSES, default: 'Requested' },
    paid: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', schema);
