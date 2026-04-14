import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  batch: Number,   // 1 or 2
  squad: Number    // 1–10
}, { timestamps: true });

export default mongoose.model("User", userSchema);