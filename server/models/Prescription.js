import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxLength: 150 },
    dosage: { type: String, required: true, trim: true, maxLength: 100 },
    frequency: { type: String, required: true, trim: true, maxLength: 100 },
    duration: { type: String, required: true, trim: true, maxLength: 100 },
  },
  { _id: false },
);

const prescriptionSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
      index: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    diagnosis: { type: String, required: true, trim: true, maxLength: 1000 },
    medicines: {
      type: [medicineSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one medicine is required",
      },
    },
    advice: { type: String, default: "", trim: true, maxLength: 1000 },
    followUpDate: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("Prescription", prescriptionSchema);
