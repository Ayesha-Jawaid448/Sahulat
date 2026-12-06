import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    amount: { type: Number, required: true },
    idempotencyKey: { type: String, required: true },
    receiptNo: String,
    status: { type: String, enum: ['pending', 'success', 'failed', 'refunded'], default: 'pending' },
  },
  { timestamps: true }
);

// Same user + same key can only ever create ONE payment -> retries never double charge.
schema.index({ user: 1, idempotencyKey: 1 }, { unique: true });

export default mongoose.model('Payment', schema);
