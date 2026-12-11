import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";

const DEFAULT_PASSWORD = process.env.SEED_PATIENT_PASSWORD || "Patient@12345";

const PATIENTS = [
  {
    name: "Aarohi Deshpande",
    email: "aarohi.deshpande@patient.com",
    phone: "+91-9810200101",
  },
  {
    name: "Vivaan Mehta",
    email: "vivaan.mehta@patient.com",
    phone: "+91-9810200102",
  },
  {
    name: "Diya Verma",
    email: "diya.verma@patient.com",
    phone: "+91-9810200103",
  },
  {
    name: "Reyansh Gupta",
    email: "reyansh.gupta@patient.com",
    phone: "+91-9810200104",
  },
  {
    name: "Anvi Kulkarni",
    email: "anvi.kulkarni@patient.com",
    phone: "+91-9810200105",
  },
  {
    name: "Ishaan Nair",
    email: "ishaan.nair@patient.com",
    phone: "+91-9810200106",
  },
  {
    name: "Myra Joshi",
    email: "myra.joshi@patient.com",
    phone: "+91-9810200107",
  },
  {
    name: "Advait Rao",
    email: "advait.rao@patient.com",
    phone: "+91-9810200108",
  },
  {
    name: "Saanvi Iyer",
    email: "saanvi.iyer@patient.com",
    phone: "+91-9810200109",
  },
  {
    name: "Kabir Malhotra",
    email: "kabir.malhotra@patient.com",
    phone: "+91-9810200110",
  },
  {
    name: "Kiara Patel",
    email: "kiara.patel@patient.com",
    phone: "+91-9810200111",
  },
  {
    name: "Vihaan Sharma",
    email: "vihaan.sharma@patient.com",
    phone: "+91-9810200112",
  },
  {
    name: "Pari Singh",
    email: "pari.singh@patient.com",
    phone: "+91-9810200113",
  },
  {
    name: "Arnav Chatterjee",
    email: "arnav.chatterjee@patient.com",
    phone: "+91-9810200114",
  },
  {
    name: "Ira Banerjee",
    email: "ira.banerjee@patient.com",
    phone: "+91-9810200115",
  },
  {
    name: "Dhruv Kapoor",
    email: "dhruv.kapoor@patient.com",
    phone: "+91-9810200116",
  },
  {
    name: "Tara Krishnan",
    email: "tara.krishnan@patient.com",
    phone: "+91-9810200117",
  },
  {
    name: "Shaurya Menon",
    email: "shaurya.menon@patient.com",
    phone: "+91-9810200118",
  },
  {
    name: "Naira Sengupta",
    email: "naira.sengupta@patient.com",
    phone: "+91-9810200119",
  },
  {
    name: "Pranav Gokhale",
    email: "pranav.gokhale@patient.com",
    phone: "+91-9810200120",
  },
  {
    name: "Riya Choudhary",
    email: "riya.choudhary@patient.com",
    phone: "+91-9810200121",
  },
  {
    name: "Atharv Tiwari",
    email: "atharv.tiwari@patient.com",
    phone: "+91-9810200122",
  },
  {
    name: "Zoya Qureshi",
    email: "zoya.qureshi@patient.com",
    phone: "+91-9810200123",
  },
  {
    name: "Yashwant Patil",
    email: "yashwant.patil@patient.com",
    phone: "+91-9810200124",
  },
  {
    name: "Meghna Das",
    email: "meghna.das@patient.com",
    phone: "+91-9810200125",
  },
  {
    name: "Karanveer Gill",
    email: "karanveer.gill@patient.com",
    phone: "+91-9810200126",
  },
  {
    name: "Shruti Bhosale",
    email: "shruti.bhosale@patient.com",
    phone: "+91-9810200127",
  },
  {
    name: "Nikhil Saxena",
    email: "nikhil.saxena@patient.com",
    phone: "+91-9810200128",
  },
  {
    name: "Pooja Hegde",
    email: "pooja.hegde@patient.com",
    phone: "+91-9810200129",
  },
  {
    name: "Tanmay Kulkarni",
    email: "tanmay.kulkarni@patient.com",
    phone: "+91-9810200130",
  },
];

const seedPatients = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 12);

    let createdCount = 0;
    let skippedCount = 0;

    for (const patient of PATIENTS) {
      const email = patient.email.toLowerCase();
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        skippedCount += 1;
        continue;
      }

      await User.create({
        name: patient.name,
        email,
        password: hashedPassword,
        phone: patient.phone,
        role: "patient",
        isBlocked: false,
      });

      createdCount += 1;
    }

    const totalPatients = await User.countDocuments({ role: "patient" });
    console.log(
      `Patient seeding completed: ${createdCount} created, ${skippedCount} already existed. Total patients: ${totalPatients}.`,
    );
  } catch (error) {
    console.error("Patient seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedPatients();
