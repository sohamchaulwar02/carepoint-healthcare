import "dotenv/config";
import mongoose from "mongoose";

import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Availability from "../models/Availability.js";
import Appointment from "../models/Appointment.js";
import { minutes, clock } from "../utils/slots.js";

const REASONS = [
  "Routine health checkup and consultation",
  "Follow-up visit for blood pressure monitoring",
  "Persistent headache and fatigue for 3 days",
  "Seasonal allergy and skin rash evaluation",
  "Knee pain while walking and stiffness",
  "Annual dental cleaning and checkup",
  "Chest discomfort and ECG review",
  "Child vaccination and growth checkup",
];

const formatISTDate = (date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);

const findNextAvailableSlot = async (
  doctorId,
  availability,
  startDayOffset = 1,
) => {
  const startMin = minutes(availability.startTime);
  const endMin = minutes(availability.endTime);
  const duration = availability.slotDuration;

  for (
    let offset = startDayOffset;
    offset <= startDayOffset + 14;
    offset += 1
  ) {
    const candidate = new Date(Date.now() + offset * 24 * 60 * 60 * 1000);
    const dateStr = formatISTDate(candidate);
    const day = new Date(`${dateStr}T12:00:00+05:30`).getDay();

    if (!availability.workingDays.includes(day)) continue;
    if (availability.leaveDays.includes(dateStr)) continue;

    const existing = await Appointment.find({
      doctor: doctorId,
      appointmentDate: dateStr,
      status: { $in: ["Pending", "Done"] },
    }).select("startTime");

    const taken = new Set(existing.map((a) => a.startTime));

    for (let t = startMin; t + duration <= endMin; t += duration) {
      const startTime = clock(t);
      if (!taken.has(startTime)) {
        return {
          appointmentDate: dateStr,
          startTime,
          endTime: clock(t + duration),
        };
      }
    }
  }

  return null;
};

const seedAppointments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const patients = await User.find({ role: "patient", isBlocked: false })
      .sort({ createdAt: 1 })
      .limit(8);

    if (patients.length === 0) {
      throw new Error("No patients found in database.");
    }

    const doctors = await DoctorProfile.find({ approvalStatus: "approved" })
      .populate("user", "name")
      .sort({ createdAt: 1 });

    if (doctors.length === 0) {
      throw new Error("No approved doctors found in database.");
    }

    const availabilities = await Availability.find({
      doctor: { $in: doctors.map((d) => d._id) },
    });
    const availabilityMap = new Map(
      availabilities.map((a) => [String(a.doctor), a]),
    );

    const bookableDoctors = doctors.filter((d) =>
      availabilityMap.has(String(d._id)),
    );

    if (bookableDoctors.length === 0) {
      throw new Error("No doctors with availability found.");
    }

    let createdCount = 0;

    for (let i = 0; i < patients.length; i += 1) {
      const patient = patients[i];
      const doctor = bookableDoctors[i % bookableDoctors.length];
      const availability = availabilityMap.get(String(doctor._id));

      const slot = await findNextAvailableSlot(
        doctor._id,
        availability,
        1 + Math.floor(i / bookableDoctors.length),
      );
      if (!slot) continue;

      const appointment = await Appointment.create({
        patient: patient._id,
        doctor: doctor._id,
        appointmentDate: slot.appointmentDate,
        startTime: slot.startTime,
        endTime: slot.endTime,
        reason: REASONS[i % REASONS.length],
        status: "Pending",
      });

      createdCount += 1;
      console.log(
        `Booked: ${patient.name} -> ${doctor.user?.name || doctor._id} on ${appointment.appointmentDate} at ${appointment.startTime}-${appointment.endTime}`,
      );
    }

    const totalAppointments = await Appointment.countDocuments();
    console.log(
      `Appointment seeding completed: ${createdCount} created. Total appointments in DB: ${totalAppointments}.`,
    );
  } catch (error) {
    console.error("Appointment seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAppointments();
