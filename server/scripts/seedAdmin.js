import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Specialty from "../models/Specialty.js";

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = (
      process.env.ADMIN_EMAIL || "admin@example.com"
    ).toLowerCase();

    const password = process.env.ADMIN_PASSWORD || "Admin@12345";

    const hashedPassword = await bcrypt.hash(password, 12);

    let admin = await User.findOne({ email });

    if (admin) {
      admin.name = process.env.ADMIN_NAME || "System Admin";
      admin.password = hashedPassword;
      admin.role = "admin";
      admin.isBlocked = false;

      await admin.save();

      console.log("Existing admin account repaired:", email);
    } else {
      admin = await User.create({
        name: process.env.ADMIN_NAME || "System Admin",
        email,
        password: hashedPassword,
        role: "admin",
        isBlocked: false,
      });

      console.log("Admin created:", email);
    }

    const specialties = [
      "General Physician",
      "Cardiologist",
      "Dermatologist",
      "Pediatrician",
      "Orthopedic",
      "Neurologist",
      "Dentist",
    ];

    for (const name of specialties) {
      await Specialty.updateOne(
        { name },
        { $setOnInsert: { name } },
        { upsert: true },
      );
    }

    console.log("Sample specialties ensured.");
    console.log("Admin seeding completed.");
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
