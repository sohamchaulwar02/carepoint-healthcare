import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    specialty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Specialty",
      required: true,
    },
    qualification: { type: String, required: true, trim: true },
    experience: { type: Number, required: true, min: 0 },
    fees: { type: Number, required: true, min: 0 },
    bio: { type: String, default: "" },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: { type: String, default: "" },
  },
  { timestamps: true },
);
schema.index({ approvalStatus: 1, specialty: 1 });
export default mongoose.model("DoctorProfile", schema);
