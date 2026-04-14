import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: mongoose.Schema.Types.ObjectId,
    date: Date,
    seatNumber: Number,
    batch: Number,

    // ✅ NEW FIELD
    isCheckedIn: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);