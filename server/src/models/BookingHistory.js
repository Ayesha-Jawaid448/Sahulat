import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    status: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const blocked = ['updateOne', 'updateMany', 'findOneAndUpdate', 'findOneAndReplace', 'replaceOne', 'deleteOne', 'deleteMany', 'findOneAndDelete'];
blocked.forEach((op) =>
  schema.pre(op, function () {
    throw new Error('Booking history is immutable');
  })
);
schema.pre('save', function (next) {
  if (!this.isNew) return next(new Error('Booking history is immutable'));
  next();
});

export default mongoose.model('BookingHistory', schema);
