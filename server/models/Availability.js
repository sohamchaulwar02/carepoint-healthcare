import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
      unique: true,
    },
    workingDays: { type: [Number], default: [1, 2, 3, 4, 5] },
    startTime: { type: String, default: "09:00" },
    endTime: { type: String, default: "17:00" },
    slotDuration: { type: Number, default: 30, min: 10, max: 240 },
    leaveDays: { type: [String], default: [] },
  },
  { timestamps: true },
);
export default mongoose.model("Availability", schema);
