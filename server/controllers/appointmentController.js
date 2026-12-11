import crypto from "crypto";
import QRCode from "qrcode";
import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Availability from "../models/Availability.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { minutes, isPastSlot } from "../utils/slots.js";
import { sendAppointmentEmail } from "../utils/mailer.js";

function todayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

function triggerBookingEmail(patient, doctorProfileId, appointment) {
  DoctorProfile.findById(doctorProfileId)
    .populate("user", "name")
    .then((doc) => {
      const doctorName = doc?.user?.name || "Your Doctor";
      return sendAppointmentEmail({
        to: patient?.email,
        subject: `Appointment Confirmed: ${appointment.appointmentDate} at ${appointment.startTime}`,
        badgeText: "Booking Confirmed",
        title: `Appointment booked with ${doctorName}`,
        intro: `Hello ${patient?.name || "Patient"}, your appointment has been confirmed.`,
        doctorName,
        date: appointment.appointmentDate,
        time: `${appointment.startTime} – ${appointment.endTime}`,
      });
    })
    .catch((err) =>
      console.error("[Mailer] Booking email trigger failed:", err.message),
    );
}

function triggerCancellationEmail(appointment) {
  Promise.all([
    User.findById(appointment.patient).select("name email"),
    DoctorProfile.findById(appointment.doctor).populate("user", "name"),
  ])
    .then(([patient, doc]) => {
      const doctorName = doc?.user?.name || "Your Doctor";
      return sendAppointmentEmail({
        to: patient?.email,
        subject: `Appointment Cancelled: ${appointment.appointmentDate} at ${appointment.startTime}`,
        badgeText: "Appointment Cancelled",
        title: `Appointment with ${doctorName} cancelled`,
        intro: `Hello ${patient?.name || "Patient"}, your appointment has been cancelled.`,
        doctorName,
        date: appointment.appointmentDate,
        time: `${appointment.startTime} – ${appointment.endTime}`,
      });
    })
    .catch((err) =>
      console.error("[Mailer] Cancellation email trigger failed:", err.message),
    );
}

export const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, appointmentDate, startTime, reason } = req.body;
  if (!doctorId || !appointmentDate || !startTime)
    return res
      .status(400)
      .json({ message: "Doctor, date and time are required" });
  if (appointmentDate < todayIST() || isPastSlot(appointmentDate, startTime))
    return res
      .status(400)
      .json({ message: "Cannot book an appointment in the past" });
  const doctor = await DoctorProfile.findById(doctorId);
  if (!doctor || doctor.approvalStatus !== "approved")
    return res.status(404).json({ message: "Approved doctor not found" });
  const a = await Availability.findOne({ doctor: doctorId });
  const day = new Date(`${appointmentDate}T12:00:00+05:30`).getDay();
  if (
    !a ||
    !a.workingDays.includes(day) ||
    a.leaveDays.includes(appointmentDate)
  )
    return res
      .status(400)
      .json({ message: "Doctor is not available on this date" });
  const start = minutes(startTime);
  if (
    start < minutes(a.startTime) ||
    start + a.slotDuration > minutes(a.endTime) ||
    (start - minutes(a.startTime)) % a.slotDuration !== 0
  )
    return res
      .status(400)
      .json({ message: "Selected time is outside available slots" });
  const endTime = `${String(Math.floor((start + a.slotDuration) / 60)).padStart(2, "0")}:${String((start + a.slotDuration) % 60).padStart(2, "0")}`;
  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    appointmentDate,
    startTime,
    endTime,
    reason,
    reminderSent: false,
    checkInToken: crypto.randomBytes(16).toString("hex"),
  });

  // Fire-and-forget confirmation email
  triggerBookingEmail(req.user, doctorId, appointment);

  res.status(201).json({ appointment });
});

export const myAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate({
      path: "doctor",
      populate: [
        { path: "user", select: "name" },
        { path: "specialty", select: "name" },
      ],
    })
    .sort({ appointmentDate: -1, startTime: -1 });
  res.json({ appointments });
});

export const doctorAppointments = asyncHandler(async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id });
  if (!profile)
    return res.status(404).json({ message: "Doctor profile not found" });
  const { filter = "all" } = req.query;
  const today = todayIST();
  const query = { doctor: profile._id };
  if (filter === "today") query.appointmentDate = today;
  if (filter === "upcoming") query.appointmentDate = { $gte: today };
  if (filter === "past") query.appointmentDate = { $lt: today };
  const appointments = await Appointment.find(query)
    .populate("patient", "name email phone")
    .sort({ appointmentDate: 1, startTime: 1 });
  res.json({ appointments });
});

export const adminAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find()
    .populate("patient", "name email")
    .populate({ path: "doctor", populate: { path: "user", select: "name" } })
    .sort({ appointmentDate: -1 });
  res.json({ appointments });
});

export const cancelAppointment = asyncHandler(async (req, res) => {
  const existing = await Appointment.findById(req.params.id);
  if (!existing)
    return res.status(404).json({ message: "Appointment not found" });
  const ownsPatient = String(existing.patient) === String(req.user._id);
  const profile =
    req.user.role === "doctor"
      ? await DoctorProfile.findOne({ user: req.user._id })
      : null;
  const ownsDoctor =
    profile && String(existing.doctor) === String(profile._id);
  if (req.user.role !== "admin" && !ownsPatient && !ownsDoctor)
    return res.status(403).json({ message: "Not allowed" });

  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, status: "Pending" },
    { status: "Cancelled", cancelledBy: req.user._id },
    { new: true },
  );
  if (!appointment) {
    return res
      .status(400)
      .json({ message: "Status is final and cannot be changed." });
  }

  // Fire-and-forget cancellation email
  triggerCancellationEmail(appointment);

  res.json({ appointment });
});

export const rescheduleAppointment = asyncHandler(async (req, res) => {
  const old = await Appointment.findById(req.params.id);
  if (!old || String(old.patient) !== String(req.user._id))
    return res.status(404).json({ message: "Appointment not found" });
  if (old.status !== "Pending")
    return res
      .status(400)
      .json({ message: "Only pending appointments can be rescheduled" });
  const { appointmentDate, startTime } = req.body;
  old.status = "Cancelled";
  old.cancelledBy = req.user._id;
  await old.save();
  try {
    const created = await createReplacement(
      req.user._id,
      old.doctor,
      appointmentDate,
      startTime,
      old.reason,
    );
    res.json({ appointment: created });
  } catch (e) {
    old.status = "Pending";
    old.cancelledBy = null;
    await old.save();
    throw e;
  }
});

async function createReplacement(patient, doctorId, date, time, reason) {
  const doctor = await DoctorProfile.findById(doctorId);
  const a = await Availability.findOne({ doctor: doctorId });
  if (
    !doctor ||
    doctor.approvalStatus !== "approved" ||
    !a ||
    date < todayIST() ||
    isPastSlot(date, time)
  )
    throw Object.assign(new Error("Invalid new appointment slot"), {
      statusCode: 400,
    });
  const day = new Date(`${date}T12:00:00+05:30`).getDay();
  const start = minutes(time);
  if (
    !a.workingDays.includes(day) ||
    a.leaveDays.includes(date) ||
    start < minutes(a.startTime) ||
    start + a.slotDuration > minutes(a.endTime) ||
    (start - minutes(a.startTime)) % a.slotDuration !== 0
  )
    throw Object.assign(new Error("New time is not available"), {
      statusCode: 400,
    });
  const end = start + a.slotDuration;
  return Appointment.create({
    patient,
    doctor: doctorId,
    appointmentDate: date,
    startTime: time,
    endTime: `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`,
    reason,
    reminderSent: false,
    checkInToken: crypto.randomBytes(16).toString("hex"),
    checkedIn: false,
    checkedInAt: null,
  });
}

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["Done", "Cancelled", "No-show"].includes(status))
    return res.status(400).json({ message: "Invalid status" });
  const existing = await Appointment.findById(req.params.id);
  if (!existing)
    return res.status(404).json({ message: "Appointment not found" });
  if (req.user.role === "doctor") {
    const p = await DoctorProfile.findOne({ user: req.user._id });
    if (!p || String(p._id) !== String(existing.doctor))
      return res.status(403).json({ message: "Not your appointment" });
  }

  const update = { status };
  if (status === "Cancelled") {
    update.cancelledBy = req.user._id;
  }

  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, status: "Pending" },
    update,
    { new: true },
  );
  if (!appointment) {
    return res
      .status(400)
      .json({ message: "Status is final and cannot be changed." });
  }

  if (status === "Cancelled") {
    triggerCancellationEmail(appointment);
  }

  res.json({ appointment });
});

export const getAppointmentQr = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }

  const ownsPatient = String(appointment.patient) === String(req.user._id);
  const profile =
    req.user.role === "doctor"
      ? await DoctorProfile.findOne({ user: req.user._id })
      : null;
  const ownsDoctor =
    profile && String(appointment.doctor) === String(profile._id);

  if (req.user.role !== "admin" && !ownsPatient && !ownsDoctor) {
    return res.status(403).json({ message: "Not allowed" });
  }

  if (!appointment.checkInToken) {
    appointment.checkInToken = crypto.randomBytes(16).toString("hex");
    await appointment.save();
  }

  const qrDataUrl = await QRCode.toDataURL(appointment.checkInToken, {
    width: 240,
    margin: 2,
  });

  res.json({
    qrDataUrl,
    checkInToken: appointment.checkInToken,
    checkedIn: appointment.checkedIn,
    checkedInAt: appointment.checkedInAt,
  });
});

export const checkInAppointment = asyncHandler(async (req, res) => {
  const token = String(req.body?.token || "").trim();
  if (!token) {
    return res.status(400).json({ message: "Check-in code is required" });
  }

  const appointment = await Appointment.findOne({ checkInToken: token })
    .populate("patient", "name email phone")
    .populate({
      path: "doctor",
      populate: [
        { path: "user", select: "name" },
        { path: "specialty", select: "name" },
      ],
    });

  if (!appointment) {
    return res.status(404).json({ message: "Invalid check-in code" });
  }

  if (req.user.role === "doctor") {
    const profile = await DoctorProfile.findOne({ user: req.user._id });
    if (!profile || String(appointment.doctor?._id) !== String(profile._id)) {
      return res
        .status(403)
        .json({ message: "This appointment belongs to another doctor" });
    }
  }

  if (appointment.status === "Cancelled") {
    return res
      .status(400)
      .json({ message: "Cancelled appointments cannot be checked in" });
  }

  if (appointment.checkedIn) {
    return res
      .status(400)
      .json({ message: "This check-in code has already been used" });
  }

  if (appointment.appointmentDate !== todayIST()) {
    return res.status(400).json({
      message: `Check-in is only allowed on the appointment date (${appointment.appointmentDate})`,
    });
  }

  appointment.checkedIn = true;
  appointment.checkedInAt = new Date();
  await appointment.save();

  res.json({
    message: "Patient checked in successfully",
    appointment: {
      _id: appointment._id,
      patientName: appointment.patient?.name || "Patient",
      doctorName: appointment.doctor?.user?.name || "Doctor",
      specialty: appointment.doctor?.specialty?.name || "",
      appointmentDate: appointment.appointmentDate,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      checkedIn: appointment.checkedIn,
      checkedInAt: appointment.checkedInAt,
    },
  });
});
