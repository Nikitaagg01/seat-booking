import Booking from "../models/Booking.js";
import User from "../models/User.js";

// 📅 Batch logic
function isValidDay(batch, date) {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  const week = Math.ceil(d.getDate() / 7);

  if (batch == 1) {
    return week % 2 === 1
      ? day >= 1 && day <= 3
      : day === 4 || day === 5;
  }

  if (batch == 2) {
    return week % 2 === 1
      ? day === 4 || day === 5
      : day >= 1 && day <= 3;
  }

  return false;
}

// 🚫 Holiday check
const isHoliday = (date) => {
  const d = new Date(date);
  const day = d.getDay();

  if (day === 0) return true; // Sunday

  const holidays = ["2026-01-26", "2026-08-15"];
  return holidays.includes(date);
};

// ⏰ Time check
const isAfter4PM = () => {
  const now = new Date();
  return now.getHours() >= 16;
};

// ✅ BOOK SEAT
export const bookSeat = async (req, res) => {
  try {
    const { userId, date, seatNumber } = req.body;

    const user = await User.findById(userId);

    // 🚫 Holiday
    if (isHoliday(date)) {
      return res.status(400).json({ msg: "Holiday - booking not allowed" });
    }

    // ⏰ Time
    if (isAfter4PM()) {
      return res.status(400).json({ msg: "Booking closed after 4PM" });
    }

    // 📅 Batch day
    if (!isValidDay(user.batch, date)) {
      return res.status(400).json({ msg: "Not your office day" });
    }

    // ❌ Seat full
    const total = await Booking.countDocuments({ date });
    if (total >= 50) {
      return res.status(400).json({ msg: "Seats full" });
    }

    // ❌ Already booked
    const exists = await Booking.findOne({ date, seatNumber });
    if (exists) {
      return res.status(400).json({ msg: "Seat already booked" });
    }

    // ❌ User already booked
    const already = await Booking.findOne({ userId, date });
    if (already) {
      return res.status(400).json({ msg: "You already booked a seat" });
    }

    // ✅ Save
    const booking = await Booking.create({
      userId,
      date,
      seatNumber,
      batch: user.batch,
      isCheckedIn: false
    });

    res.json({ msg: "Seat booked successfully", booking });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// 📡 GET BOOKINGS
export const getBookings = async (req, res) => {
  try {
    const { date } = req.query;

    const bookings = await Booking.find({ date });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// ❌ CANCEL BOOKING
export const cancelBooking = async (req, res) => {
  try {
    const { userId, date } = req.body;

    await Booking.findOneAndDelete({ userId, date });

    res.json({ msg: "Booking cancelled successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// ✅ CHECK-IN
export const checkIn = async (req, res) => {
  try {
    const { userId, date } = req.body;

    const booking = await Booking.findOne({ userId, date });

    if (!booking) {
      return res.status(404).json({ msg: "No booking found" });
    }

    booking.isCheckedIn = true;
    await booking.save();

    res.json({ msg: "✅ Checked in successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// ⏳ AUTO CANCEL (run with setInterval)
export const autoCancelUnChecked = async () => {
  try {
    const now = new Date();
    const hour = now.getHours();

    if (hour >= 10) {
      const result = await Booking.deleteMany({ isCheckedIn: false });
      console.log(`❌ Auto removed ${result.deletedCount} unchecked bookings`);
    }
  } catch (err) {
    console.log(err);
  }
};