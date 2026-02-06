require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");


const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

// ------------------ Model ------------------
const Booking = mongoose.model("Booking", {
  studentName: String,
  date: String,
  time: String,
  reason: String,
  createdAt: { type: Date, default: Date.now }
});

// ------------------ Helpers ------------------
function generateTimeSlots() {
  return [
    "9:30 AM - 10:30 AM",
    "10:30 AM - 11:30 AM",
    "11:30 AM - 12:30 PM",
    "12:30 PM - 1:30 PM",
    "2:30 PM - 3:30 PM",
    "3:30 PM - 4:30 PM",
    "4:30 PM - 5:30 PM",
  ];
}

function isValidDate(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();

  const day = date.getDay();
  if (day === 0 || day === 6) return false;

  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay() + 1);

  const end = new Date(start);
  end.setDate(start.getDate() + 4);

  return date >= start && date <= end;
}

// ------------------ Routes ------------------
app.get("/api/slots", async (req, res) => {
  const { date } = req.query;

  if (!isValidDate(date)) return res.json([]);

  const allSlots = generateTimeSlots();
  const bookings = await Booking.find({ date });
  const booked = bookings.map(b => b.time);

  const available = allSlots.filter(s => !booked.includes(s));
  res.json(available);
});

app.post("/api/book", async (req, res) => {
  const { studentName, date, time, reason } = req.body;

  if (!studentName || !date || !time) {
    return res.status(400).json({ error: "Missing fields" });
  }

  if (!isValidDate(date)) {
    return res.status(400).json({ error: "Invalid date" });
  }

  const exists = await Booking.findOne({ date, time });
  if (exists) {
    return res.status(400).json({ error: "Slot already booked" });
  }

  const booking = await Booking.create({
    studentName,
    date,
    time,
    reason,
  });

  res.json(booking);
});

// ------------------ Start server ------------------
app.listen(process.env.PORT || 3000, () => {
  console.log("Backend running at http://localhost:3000");
});
