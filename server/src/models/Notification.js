import mongoose from 'mongoose';

export default mongoose.model(
  'Notification',
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      title: String,
      message: String,
      booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
      read: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);
