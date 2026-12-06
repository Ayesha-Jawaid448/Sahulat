import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer' },
    phone: String,
    walletBalance: { type: Number, default: 0, min: 0 },
    provider: {
      status: { type: String, enum: ['none', 'pending', 'verified', 'rejected'], default: 'none' },
      category: String,
      area: String,
      bio: String,
      documents: [{ originalName: String, filename: String }],
      rejectionReason: String,
      reviewedAt: Date,
    },
  },
  { timestamps: true }
);

schema.set('toJSON', {
  transform: (_, r) => {
    delete r.password;
    delete r.__v;
    return r;
  },
});

export default mongoose.model('User', schema);
