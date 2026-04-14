import { useEffect, useState } from "react";
import axios from "axios";

export default function BookSeat() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [selected, setSelected] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);

  // 🗓️ WEEK LOGIC
  const getWeekDates = () => {
    const today = new Date();
    const day = today.getDay();

    const monday = new Date(today);
    monday.setDate(today.getDate() - day + 1);

    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);

      return {
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        fullDate: d.toISOString().split("T")[0],
      };
    });
  };

  const [weekDates] = useState(getWeekDates());
  const [selectedDate, setSelectedDate] = useState(
    getWeekDates()[0].fullDate
  );

  const seats = Array.from({ length: 50 }, (_, i) => i + 1);

  // 📡 Fetch bookings
  const fetchBookings = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/booking/all?date=${selectedDate}`
      );
      setBookedSeats(res.data.map((b) => b.seatNumber));
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedDate]);

  // 🚫 Holiday check
  const isHoliday = (date) => {
    const d = new Date(date);
    return d.getDay() === 0;
  };

  // ⏰ Time check
  const isAfter4PM = () => {
    const now = new Date();
    return now.getHours() >= 16;
  };

  // 📅 Batch logic
  const isValidDay = (batch, date) => {
    const d = new Date(date);
    const day = d.getDay();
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
  };

  const isAllowed = isValidDay(user.batch, selectedDate);

  // ✅ BOOK SEAT
  const bookSeat = async () => {
    if (!selected) {
      alert("⚠️ Please select a seat first");
      return;
    }

    if (isHoliday(selectedDate)) {
      alert("❌ Holiday - booking not allowed");
      return;
    }

    if (isAfter4PM()) {
      alert("⏰ Booking closed after 4PM");
      return;
    }

    if (!isAllowed) {
      alert("❌ Not your office day");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/booking/book",
        {
          userId: user._id,
          date: selectedDate,
          seatNumber: selected,
        }
      );

      alert(res.data.msg);
      setSelected(null);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.msg);
    }
  };

  // ❌ CANCEL
  const cancelSeat = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/booking/cancel",
        {
          userId: user._id,
          date: selectedDate,
        }
      );

      alert(res.data.msg);
      setSelected(null);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.msg);
    }
  };

  // 🤖 AI SUGGEST
  const suggestSeat = () => {
    const availableSeats = seats.filter(
      (seat) => !bookedSeats.includes(seat)
    );

    if (availableSeats.length === 0) {
      alert("No seats available");
      return;
    }

    const middle = Math.ceil(seats.length / 2);

    let bestSeat = availableSeats[0];
    let minDistance = Math.abs(bestSeat - middle);

    for (let seat of availableSeats) {
      const distance = Math.abs(seat - middle);
      if (distance < minDistance) {
        minDistance = distance;
        bestSeat = seat;
      }
    }

    setSelected(bestSeat);
    alert(`🤖 AI selected seat ${bestSeat}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#1E293B] text-white p-6">

      {/* HEADER */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-center">💺 Seat Booking</h2>
        <p className="text-center text-gray-400">
          Welcome, {user?.name}
        </p>
      </div>

      {/* WEEK CALENDAR */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        {weekDates.map((day, i) => {
          const active = selectedDate === day.fullDate;
          const allowed = isValidDay(user.batch, day.fullDate);

          return (
            <button
              key={i}
              onClick={() => setSelectedDate(day.fullDate)}
              className={`p-4 rounded-2xl text-center transition shadow-md
                
                ${
                  active
                    ? "bg-indigo-500 scale-105"
                    : allowed
                    ? "bg-white/10 hover:bg-indigo-400"
                    : "bg-gray-700 opacity-40 cursor-not-allowed"
                }
              `}
            >
              <p className="font-semibold">{day.label}</p>
              <p className="text-sm">
                {day.fullDate.split("-").slice(1).join("-")}
              </p>
            </button>
          );
        })}
      </div>

      {/* STATUS */}
      <p className="text-center mb-4 text-yellow-400">
        {isAllowed
          ? "✅ You can book on this day"
          : "❌ Not your office day"}
      </p>

      {/* SEATS */}
      <div className="bg-white/5 p-6 rounded-2xl">
        <div className="grid grid-cols-5 gap-4">
          {seats.map((seat) => {
            const isBooked = bookedSeats.includes(seat);
            const isSelected = selected === seat;

            return (
              <button
                key={seat}
                disabled={isBooked || !isAllowed}
                onClick={() => setSelected(seat)}
                className={`h-14 rounded-xl font-semibold transition
                
                ${
                  isBooked
                    ? "bg-red-500"
                    : isSelected
                    ? "bg-indigo-500 scale-105"
                    : "bg-[#1E293B] hover:bg-indigo-400"
                }
              `}
              >
                {seat}
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex justify-center gap-4 mt-6 flex-wrap">
        <button
          onClick={bookSeat}
          className="bg-indigo-500 px-6 py-3 rounded-xl hover:scale-105"
        >
          Book
        </button>

        <button
          onClick={cancelSeat}
          className="bg-red-500 px-6 py-3 rounded-xl hover:scale-105"
        >
          Cancel
        </button>

        <button
          onClick={suggestSeat}
          className="bg-green-500 px-6 py-3 rounded-xl hover:scale-105"
        >
          🤖 AI Seat
        </button>
      </div>
    </div>
  );
}