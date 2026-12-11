import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxLength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    phone: { type: String, default: "" },
    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      required: true,
    },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true },
);
export default mongoose.model("User", userSchema);
