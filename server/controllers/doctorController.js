import DoctorProfile from "../models/DoctorProfile.js";
import Availability from "../models/Availability.js";
import Appointment from "../models/Appointment.js";

import { asyncHandler } from "../utils/asyncHandler.js";
import { minutes, clock, isPastSlot } from "../utils/slots.js";

// GET ALL APPROVED DOCTORS
export const listDoctors = asyncHandler(async (req, res) => {
  const { search = "", specialty = "", date = "" } = req.query;

  const query = {
    approvalStatus: "approved",
  };

  if (specialty) {
    query.specialty = specialty;
  }

  let doctors = await DoctorProfile.find(query)
    .populate("user", "name email phone")
    .populate("specialty", "name")
    .lean();

  if (search) {
    doctors = doctors.filter((doctor) =>
      doctor.user?.name?.toLowerCase().includes(search.toLowerCase()),
    );
  }

  if (date) {
    const day = new Date(`${date}T12:00:00+05:30`).getDay();

    const profiles = await Availability.find({
      doctor: { $in: doctors.map((doctor) => doctor._id) },
      workingDays: day,
      leaveDays: { $ne: date },
    }).select("doctor");

    const ids = new Set(profiles.map((profile) => String(profile.doctor)));

    doctors = doctors.filter((doctor) => ids.has(String(doctor._id)));
  }

  res.json({ doctors });
});

// GET SINGLE DOCTOR
export const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await DoctorProfile.findById(req.params.id)
    .populate("user", "name email phone")
    .populate("specialty", "name");

  if (!doctor) {
    return res.status(404).json({
      message: "Doctor not found",
    });
  }

  res.json({ doctor });
});

// GET LOGGED-IN DOCTOR PROFILE
export const myDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await DoctorProfile.findOne({
    user: req.user._id,
  }).populate("specialty", "name");

  if (!doctor) {
    return res.status(404).json({
      message: "Doctor profile not found",
    });
  }

  res.json({ doctor });
});

// UPDATE DOCTOR PROFILE
export const updateDoctorProfile = asyncHandler(async (req, res) => {
  const allowed = ["qualification", "experience", "fees", "bio"];

  const update = {};

  allowed.forEach((key) => {
    if (req.body[key] !== undefined) {
      update[key] = req.body[key];
    }
  });

  const doctor = await DoctorProfile.findOneAndUpdate(
    { user: req.user._id },
    update,
    {
      new: true,
      runValidators: true,
    },
  );

  if (!doctor) {
    return res.status(404).json({
      message: "Doctor profile not found",
    });
  }

  res.json({ doctor });
});

// GET DOCTOR AVAILABILITY
export const getAvailability = asyncHandler(async (req, res) => {
  const availability = await Availability.findOne({
    doctor: req.params.id,
  });

  res.json({ availability });
});

// UPDATE DOCTOR AVAILABILITY
export const updateAvailability = asyncHandler(async (req, res) => {
  const { workingDays, startTime, endTime, slotDuration, leaveDays } = req.body;

  if (
    !Array.isArray(workingDays) ||
    !startTime ||
    !endTime ||
    startTime >= endTime ||
    !slotDuration
  ) {
    return res.status(400).json({
      message: "Invalid availability details",
    });
  }

  const profile = await DoctorProfile.findOne({
    user: req.user._id,
    approvalStatus: "approved",
  });

  if (!profile) {
    return res.status(403).json({
      message: "Only approved doctors can manage availability",
    });
  }

  const availability = await Availability.findOneAndUpdate(
    { doctor: profile._id },
    {
      workingDays,
      startTime,
      endTime,
      slotDuration,
      leaveDays: leaveDays || [],
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    },
  );

  res.json({ availability });
});

// GET AVAILABLE TIME SLOTS
export const availableSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;

  // IMPORTANT: Route parameter is :id
  const doctorId = req.params.id;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({
      message: "Valid date in YYYY-MM-DD format is required",
    });
  }

  // Find doctor
  const profile = await DoctorProfile.findById(doctorId);

  if (!profile || profile.approvalStatus !== "approved") {
    return res.status(404).json({
      message: "Doctor unavailable",
    });
  }

  // Find availability
  const availability = await Availability.findOne({
    doctor: doctorId,
  });

  if (!availability) {
    return res.status(404).json({
      message: "Doctor availability not configured",
    });
  }

  // Check working day
  const day = new Date(`${date}T12:00:00+05:30`).getDay();

  if (
    !availability.workingDays.includes(day) ||
    availability.leaveDays.includes(date)
  ) {
    return res.json({
      date,
      slots: [],
    });
  }

  // Find already booked appointments
  const booked = await Appointment.find({
    doctor: doctorId,
    appointmentDate: date,
    status: {
      $in: ["Pending", "Done"],
    },
  }).select("startTime");

  const busy = new Set(booked.map((appointment) => appointment.startTime));

  const slots = [];

  // Generate available slots
  for (
    let t = minutes(availability.startTime);
    t + availability.slotDuration <= minutes(availability.endTime);
    t += availability.slotDuration
  ) {
    const startTime = clock(t);
    const endTime = clock(t + availability.slotDuration);

    if (!busy.has(startTime) && !isPastSlot(date, startTime)) {
      slots.push({
        startTime,
        endTime,
      });
    }
  }

  res.json({
    date,
    slots,
  });
});
