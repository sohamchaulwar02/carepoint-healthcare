import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Specialty from "../models/Specialty.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Availability from "../models/Availability.js";

const DEFAULT_PASSWORD = process.env.SEED_DOCTOR_PASSWORD || "Doctor@12345";

const SPECIALTY_NAMES = [
  "General Physician",
  "Cardiologist",
  "Dermatologist",
  "Pediatrician",
  "Orthopedic",
  "Neurologist",
  "Dentist",
];

const DOCTORS = [
  {
    name: "Dr. Aarav Sharma",
    email: "aarav.sharma@clinic.com",
    phone: "+91-9820100101",
    specialty: "General Physician",
    qualification: "MBBS, MD (General Medicine)",
    experience: 11,
    fees: 500,
    bio: "Primary care specialist focused on preventive medicine, diabetes, and hypertension management.",
    workingDays: [1, 2, 3, 4, 5, 6],
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 20,
  },
  {
    name: "Dr. Meera Nair",
    email: "meera.nair@clinic.com",
    phone: "+91-9820100102",
    specialty: "General Physician",
    qualification: "MBBS, DNB (Family Medicine)",
    experience: 8,
    fees: 450,
    bio: "Family physician experienced in acute infections, lifestyle disorders, and geriatric care.",
    workingDays: [1, 2, 3, 4, 5],
    startTime: "10:00",
    endTime: "18:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Rohan Kulkarni",
    email: "rohan.kulkarni@clinic.com",
    phone: "+91-9820100103",
    specialty: "General Physician",
    qualification: "MBBS, MD (Internal Medicine)",
    experience: 14,
    fees: 600,
    bio: "Internal medicine consultant specializing in metabolic syndromes and thyroid disorders.",
    workingDays: [1, 2, 4, 5, 6],
    startTime: "08:30",
    endTime: "16:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Vikramaditya Rao",
    email: "vikram.rao@clinic.com",
    phone: "+91-9820100104",
    specialty: "Cardiologist",
    qualification: "MBBS, MD, DM (Cardiology)",
    experience: 16,
    fees: 1200,
    bio: "Interventional cardiologist with expertise in coronary artery disease and heart failure care.",
    workingDays: [1, 2, 3, 4, 5],
    startTime: "09:30",
    endTime: "17:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Ananya Deshmukh",
    email: "ananya.deshmukh@clinic.com",
    phone: "+91-9820100105",
    specialty: "Cardiologist",
    qualification: "MBBS, MD, DNB (Cardiology)",
    experience: 10,
    fees: 1000,
    bio: "Non-invasive cardiologist specializing in echocardiography, arrhythmias, and preventive heart health.",
    workingDays: [1, 3, 4, 5, 6],
    startTime: "10:00",
    endTime: "17:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Siddharth Verma",
    email: "siddharth.verma@clinic.com",
    phone: "+91-9820100106",
    specialty: "Cardiologist",
    qualification: "MBBS, MD, DM (Cardiology)",
    experience: 13,
    fees: 1100,
    bio: "Clinical cardiologist focusing on lipid management, hypertension, and post-angioplasty rehab.",
    workingDays: [1, 2, 3, 5, 6],
    startTime: "09:00",
    endTime: "16:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Priya Iyer",
    email: "priya.iyer@clinic.com",
    phone: "+91-9820100107",
    specialty: "Dermatologist",
    qualification: "MBBS, MD (Dermatology, Venereology & Leprosy)",
    experience: 9,
    fees: 750,
    bio: "Clinical and cosmetic dermatologist treating acne, eczema, psoriasis, and hair disorders.",
    workingDays: [1, 2, 3, 4, 5, 6],
    startTime: "10:00",
    endTime: "18:00",
    slotDuration: 20,
  },
  {
    name: "Dr. Kabir Malhotra",
    email: "kabir.malhotra@clinic.com",
    phone: "+91-9820100108",
    specialty: "Dermatologist",
    qualification: "MBBS, DDVL, DNB (Dermatology)",
    experience: 7,
    fees: 700,
    bio: "Specialist in pediatric dermatology, skin allergies, and laser dermatological procedures.",
    workingDays: [2, 3, 4, 5, 6],
    startTime: "11:00",
    endTime: "19:00",
    slotDuration: 20,
  },
  {
    name: "Dr. Sneha Joshi",
    email: "sneha.joshi@clinic.com",
    phone: "+91-9820100109",
    specialty: "Dermatologist",
    qualification: "MBBS, MD (Dermatology)",
    experience: 12,
    fees: 850,
    bio: "Dermatologist experienced in chronic skin conditions, pigmentation therapy, and dermatosurgery.",
    workingDays: [1, 2, 4, 5],
    startTime: "09:30",
    endTime: "16:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Arjun Menon",
    email: "arjun.menon@clinic.com",
    phone: "+91-9820100110",
    specialty: "Pediatrician",
    qualification: "MBBS, MD (Pediatrics)",
    experience: 12,
    fees: 650,
    bio: "Pediatrician dedicated to newborn care, childhood immunization, and developmental milestones.",
    workingDays: [1, 2, 3, 4, 5, 6],
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 20,
  },
  {
    name: "Dr. Kavita Banerjee",
    email: "kavita.banerjee@clinic.com",
    phone: "+91-9820100111",
    specialty: "Pediatrician",
    qualification: "MBBS, DCH, DNB (Pediatrics)",
    experience: 9,
    fees: 600,
    bio: "Child health specialist focusing on pediatric respiratory allergies and adolescent nutrition.",
    workingDays: [1, 2, 3, 4, 5],
    startTime: "10:00",
    endTime: "18:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Devansh Patel",
    email: "devansh.patel@clinic.com",
    phone: "+91-9820100112",
    specialty: "Pediatrician",
    qualification: "MBBS, MD (Pediatrics), Fellowship in Neonatology",
    experience: 15,
    fees: 800,
    bio: "Neonatologist and pediatrician managing high-risk infants and childhood infectious diseases.",
    workingDays: [1, 3, 4, 5, 6],
    startTime: "08:30",
    endTime: "15:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Rajeshwar Singh",
    email: "rajeshwar.singh@clinic.com",
    phone: "+91-9820100113",
    specialty: "Orthopedic",
    qualification: "MBBS, MS (Orthopedics)",
    experience: 17,
    fees: 900,
    bio: "Orthopedic surgeon specializing in joint replacement, arthroscopy, and sports injuries.",
    workingDays: [1, 2, 3, 4, 5],
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Nisha Kapoor",
    email: "nisha.kapoor@clinic.com",
    phone: "+91-9820100114",
    specialty: "Orthopedic",
    qualification: "MBBS, DNB (Orthopedics)",
    experience: 10,
    fees: 800,
    bio: "Orthopedic consultant focused on spine care, fracture management, and osteoporosis rehab.",
    workingDays: [1, 2, 4, 5, 6],
    startTime: "10:00",
    endTime: "18:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Harish Gokhale",
    email: "harish.gokhale@clinic.com",
    phone: "+91-9820100115",
    specialty: "Orthopedic",
    qualification: "MBBS, MS (Ortho), MCh (Orthopedics)",
    experience: 14,
    fees: 950,
    bio: "Trauma and reconstructive orthopedic specialist treating ligament tears and arthritis.",
    workingDays: [2, 3, 4, 5, 6],
    startTime: "09:30",
    endTime: "16:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Nandini Krishnan",
    email: "nandini.krishnan@clinic.com",
    phone: "+91-9820100116",
    specialty: "Neurologist",
    qualification: "MBBS, MD, DM (Neurology)",
    experience: 13,
    fees: 1200,
    bio: "Neurologist specializing in migraine, epilepsy, stroke recovery, and movement disorders.",
    workingDays: [1, 2, 3, 4, 5],
    startTime: "09:30",
    endTime: "17:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Aditya Sengupta",
    email: "aditya.sengupta@clinic.com",
    phone: "+91-9820100117",
    specialty: "Neurologist",
    qualification: "MBBS, MD (Medicine), DM (Neurology)",
    experience: 11,
    fees: 1100,
    bio: "Clinical neurologist experienced in peripheral neuropathy, vertigo, and memory disorders.",
    workingDays: [1, 3, 4, 5, 6],
    startTime: "10:00",
    endTime: "17:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Farhan Qureshi",
    email: "farhan.qureshi@clinic.com",
    phone: "+91-9820100118",
    specialty: "Dentist",
    qualification: "BDS, MDS (Conservative Dentistry & Endodontics)",
    experience: 9,
    fees: 500,
    bio: "Endodontist specializing in painless root canal treatments, crowns, and restorative dentistry.",
    workingDays: [1, 2, 3, 4, 5, 6],
    startTime: "10:00",
    endTime: "19:00",
    slotDuration: 30,
  },
  {
    name: "Dr. Rhea Chatterjee",
    email: "rhea.chatterjee@clinic.com",
    phone: "+91-9820100119",
    specialty: "Dentist",
    qualification: "BDS, MDS (Orthodontics & Dentofacial Orthopedics)",
    experience: 8,
    fees: 550,
    bio: "Orthodontist offering clear aligners, braces, and smile design for teens and adults.",
    workingDays: [2, 3, 4, 5, 6],
    startTime: "10:30",
    endTime: "18:30",
    slotDuration: 30,
  },
  {
    name: "Dr. Sameer Choudhary",
    email: "sameer.choudhary@clinic.com",
    phone: "+91-9820100120",
    specialty: "Dentist",
    qualification: "BDS, MDS (Prosthodontics & Implantology)",
    experience: 12,
    fees: 650,
    bio: "Dental implantologist and prosthodontist focused on full-mouth rehabilitation and veneers.",
    workingDays: [1, 2, 3, 5, 6],
    startTime: "09:30",
    endTime: "17:30",
    slotDuration: 30,
  },
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const name of SPECIALTY_NAMES) {
      await Specialty.updateOne(
        { name },
        { $setOnInsert: { name, isActive: true } },
        { upsert: true },
      );
    }

    const specialtyDocs = await Specialty.find({
      name: { $in: SPECIALTY_NAMES },
    });
    const specialtyMap = new Map(specialtyDocs.map((s) => [s.name, s._id]));

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 12);

    let createdCount = 0;
    let skippedCount = 0;

    for (const doc of DOCTORS) {
      const specialtyId = specialtyMap.get(doc.specialty);
      if (!specialtyId) {
        throw new Error(`Specialty not found: ${doc.specialty}`);
      }

      const existingUser = await User.findOne({
        email: doc.email.toLowerCase(),
      });
      if (existingUser) {
        skippedCount += 1;
        continue;
      }

      const user = await User.create({
        name: doc.name,
        email: doc.email.toLowerCase(),
        password: hashedPassword,
        phone: doc.phone,
        role: "doctor",
        isBlocked: false,
      });

      try {
        const profile = await DoctorProfile.create({
          user: user._id,
          specialty: specialtyId,
          qualification: doc.qualification,
          experience: doc.experience,
          fees: doc.fees,
          bio: doc.bio,
          approvalStatus: "approved",
        });

        await Availability.create({
          doctor: profile._id,
          workingDays: doc.workingDays,
          startTime: doc.startTime,
          endTime: doc.endTime,
          slotDuration: doc.slotDuration,
          leaveDays: [],
        });

        createdCount += 1;
      } catch (err) {
        await User.findByIdAndDelete(user._id);
        throw err;
      }
    }

    const totalApproved = await DoctorProfile.countDocuments({
      approvalStatus: "approved",
    });
    console.log(
      `Doctor seeding completed: ${createdCount} created, ${skippedCount} already existed. Total approved doctors: ${totalApproved}.`,
    );
  } catch (error) {
    console.error("Doctor seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
