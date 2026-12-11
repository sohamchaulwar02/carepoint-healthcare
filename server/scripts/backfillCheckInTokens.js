import "dotenv/config";
import crypto from "crypto";
import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";

const backfillCheckInTokens = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const appointments = await Appointment.find({
      $or: [
        { checkInToken: { $exists: false } },
        { checkInToken: null },
        { checkInToken: "" },
      ],
    });

    let updated = 0;
    for (const appt of appointments) {
      appt.checkInToken = crypto.randomBytes(16).toString("hex");
      await appt.save();
      updated += 1;
    }

    await Appointment.syncIndexes();
    console.log(
      `Check-in token backfill complete: ${updated} appointment(s) updated.`,
    );
  } catch (error) {
    console.error("Backfill failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

backfillCheckInTokens();
