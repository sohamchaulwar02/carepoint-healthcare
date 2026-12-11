import PDFDocument from "pdfkit";
import Prescription from "../models/Prescription.js";
import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const upsertPrescription = asyncHandler(async (req, res) => {
  const { appointmentId } = req.params;
  const { diagnosis, medicines, advice = "", followUpDate = "" } = req.body;

  const profile = await DoctorProfile.findOne({ user: req.user._id });
  if (!profile) {
    return res.status(404).json({ message: "Doctor profile not found" });
  }

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }

  if (String(appointment.doctor) !== String(profile._id)) {
    return res
      .status(403)
      .json({ message: "You can only prescribe for your own appointments" });
  }

  if (appointment.status === "Cancelled") {
    return res
      .status(400)
      .json({ message: "Cannot add prescription to a cancelled appointment" });
  }

  if (!diagnosis || !String(diagnosis).trim()) {
    return res.status(400).json({ message: "Diagnosis notes are required" });
  }

  if (!Array.isArray(medicines) || medicines.length === 0) {
    return res
      .status(400)
      .json({ message: "At least one medicine is required" });
  }

  for (const med of medicines) {
    if (!med?.name?.trim() || !med?.dosage?.trim() || !med?.frequency?.trim() || !med?.duration?.trim()) {
      return res.status(400).json({
        message: "Each medicine needs name, dosage, frequency, and duration",
      });
    }
  }

  const prescription = await Prescription.findOneAndUpdate(
    { appointment: appointment._id },
    {
      appointment: appointment._id,
      doctor: profile._id,
      patient: appointment.patient,
      diagnosis: String(diagnosis).trim(),
      medicines: medicines.map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage.trim(),
        frequency: m.frequency.trim(),
        duration: m.duration.trim(),
      })),
      advice: String(advice || "").trim(),
      followUpDate: String(followUpDate || "").trim(),
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  res.status(200).json({ prescription });
});

export const getPrescriptionByAppointment = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findOne({
    appointment: req.params.appointmentId,
  })
    .populate("patient", "name email phone")
    .populate({
      path: "doctor",
      populate: [
        { path: "user", select: "name email" },
        { path: "specialty", select: "name" },
      ],
    })
    .populate("appointment", "appointmentDate startTime endTime status");

  if (!prescription) {
    return res.status(404).json({ message: "Prescription not found" });
  }

  if (req.user.role === "patient" && String(prescription.patient._id) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not allowed" });
  }

  if (req.user.role === "doctor") {
    const profile = await DoctorProfile.findOne({ user: req.user._id });
    if (!profile || String(prescription.doctor._id) !== String(profile._id)) {
      return res.status(403).json({ message: "Not allowed" });
    }
  }

  res.json({ prescription });
});

export const myPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await Prescription.find({ patient: req.user._id })
    .populate({
      path: "doctor",
      populate: [
        { path: "user", select: "name" },
        { path: "specialty", select: "name" },
      ],
    })
    .populate("appointment", "appointmentDate startTime endTime status")
    .sort({ createdAt: -1 });

  res.json({ prescriptions });
});

export const doctorPrescriptions = asyncHandler(async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id });
  if (!profile) {
    return res.status(404).json({ message: "Doctor profile not found" });
  }

  const prescriptions = await Prescription.find({ doctor: profile._id })
    .populate("patient", "name email phone")
    .populate("appointment", "appointmentDate startTime endTime status")
    .sort({ createdAt: -1 });

  res.json({ prescriptions });
});

export const adminPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await Prescription.find()
    .populate("patient", "name email")
    .populate({
      path: "doctor",
      populate: [
        { path: "user", select: "name" },
        { path: "specialty", select: "name" },
      ],
    })
    .populate("appointment", "appointmentDate startTime endTime status")
    .sort({ createdAt: -1 });

  res.json({ prescriptions });
});

export const downloadPrescriptionPdf = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate("patient", "name email phone")
    .populate({
      path: "doctor",
      populate: [
        { path: "user", select: "name" },
        { path: "specialty", select: "name" },
      ],
    })
    .populate("appointment", "appointmentDate startTime endTime");

  if (!prescription) {
    return res.status(404).json({ message: "Prescription not found" });
  }

  if (
    req.user.role === "patient" &&
    String(prescription.patient?._id) !== String(req.user._id)
  ) {
    return res.status(403).json({ message: "Not allowed" });
  }

  if (req.user.role === "doctor") {
    const profile = await DoctorProfile.findOne({ user: req.user._id });
    if (!profile || String(prescription.doctor?._id) !== String(profile._id)) {
      return res.status(403).json({ message: "Not allowed" });
    }
  }

  const clinicName = process.env.CLINIC_NAME || "CarePoint Medical Center";
  const clinicAddress =
    process.env.CLINIC_ADDRESS || "123 Health Avenue, CarePoint City";

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="prescription-${prescription._id}.pdf"`,
  );

  const doc = new PDFDocument({ margin: 48, size: "A4" });
  doc.pipe(res);

  // Header
  doc.fontSize(20).fillColor("#0f766e").text(clinicName);
  doc.fontSize(10).fillColor("#64748b").text(clinicAddress);
  doc.moveDown(0.5);
  doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor("#cbd5e1").stroke();
  doc.moveDown(1);

  // Doctor & Patient Details
  doc
    .fontSize(12)
    .fillColor("#0f172a")
    .text(`Doctor: ${prescription.doctor?.user?.name || "Doctor"}`);
  doc
    .fontSize(10)
    .fillColor("#475569")
    .text(
      `Specialty: ${prescription.doctor?.specialty?.name || "—"}   |   Qualification: ${prescription.doctor?.qualification || "—"}`,
    );
  doc.moveDown(0.6);

  doc
    .fontSize(11)
    .fillColor("#0f172a")
    .text(`Patient: ${prescription.patient?.name || "Patient"}`);
  doc
    .fontSize(10)
    .fillColor("#475569")
    .text(
      `Date: ${prescription.appointment?.appointmentDate || new Date(prescription.createdAt).toLocaleDateString("en-CA")}   |   Time: ${prescription.appointment?.startTime || "—"}`,
    );
  doc.moveDown(1);

  // Diagnosis
  doc.fontSize(12).fillColor("#0f766e").text("Diagnosis Notes");
  doc.fontSize(10).fillColor("#1e293b").text(prescription.diagnosis);
  doc.moveDown(1);

  // Medicines Table
  doc.fontSize(12).fillColor("#0f766e").text("Prescribed Medicines");
  doc.moveDown(0.4);

  const startX = 48;
  const colWidths = [165, 100, 120, 110];
  let y = doc.y;

  doc.rect(startX, y, 495, 22).fill("#f1f5f9");
  doc.fillColor("#334155").fontSize(9);
  ["Medicine", "Dosage", "Frequency", "Duration"].forEach((h, i) => {
    const x = startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0) + 6;
    doc.text(h, x, y + 7, { width: colWidths[i] - 10 });
  });
  y += 24;

  for (const med of prescription.medicines) {
    doc.fillColor("#0f172a").fontSize(9.5);
    [med.name, med.dosage, med.frequency, med.duration].forEach((val, i) => {
      const x = startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0) + 6;
      doc.text(val, x, y + 4, { width: colWidths[i] - 10 });
    });
    y += 22;
    doc
      .moveTo(startX, y)
      .lineTo(startX + 495, y)
      .strokeColor("#e2e8f0")
      .stroke();
  }

  doc.y = y + 14;

  if (prescription.advice) {
    doc.fontSize(12).fillColor("#0f766e").text("Advice");
    doc.fontSize(10).fillColor("#1e293b").text(prescription.advice);
    doc.moveDown(0.8);
  }

  if (prescription.followUpDate) {
    doc
      .fontSize(10)
      .fillColor("#0f172a")
      .text(`Follow-up Date: ${prescription.followUpDate}`);
    doc.moveDown(1);
  }

  // Footer
  doc.moveDown(2);
  doc.moveTo(48, doc.y).lineTo(547, doc.y).strokeColor("#cbd5e1").stroke();
  doc.moveDown(0.5);
  doc
    .fontSize(9)
    .fillColor("#64748b")
    .text("Computer generated prescription", { align: "center" });

  doc.end();
});
