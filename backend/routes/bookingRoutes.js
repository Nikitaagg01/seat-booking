import express from "express";

import { bookSeat, getBookings, cancelBooking, checkIn } from "../controllers/bookingController.js";

const router = express.Router();

router.post("/book", bookSeat);
router.get("/all", getBookings);
router.post("/cancel", cancelBooking);
router.post("/checkin", checkIn);

export default router;