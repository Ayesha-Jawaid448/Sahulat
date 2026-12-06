import mongoose from 'mongoose';

export default mongoose.model(
  'Service',
  new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    description: String,
  })
);
