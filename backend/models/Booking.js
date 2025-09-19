import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    seats: { type: [Number], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['confirmed', 'pending', 'cancelled'], default: 'confirmed' },
    bookingId: { type: String, unique: true },
    qrVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, trip: 1 }, { unique: true });

export default mongoose.model('Booking', bookingSchema);


