import crypto from "crypto";
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
      index: true,
    },
    appointmentDate: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    reason: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Done", "Cancelled", "No-show"],
      default: "Pending",
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reminderSent: { type: Boolean, default: false },
    checkInToken: {
      type: String,
      default: () => crypto.randomBytes(16).toString("hex"),
    },
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: Date, default: null },
  },
  { timestamps: true },
);

schema.index(
  { doctor: 1, appointmentDate: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["Pending", "Done"] } },
    name: "one_active_doctor_slot",
  },
);

schema.index(
  { checkInToken: 1 },
  { unique: true, sparse: true, name: "unique_checkin_token" },
);

export default mongoose.model("Appointment", schema);
