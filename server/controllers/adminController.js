import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Appointment from "../models/Appointment.js";
import Specialty from "../models/Specialty.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export const dashboard = asyncHandler(async (req, res) => {
  const [patients, doctors, appointments, pending, byStatus] =
    await Promise.all([
      User.countDocuments({ role: "patient" }),
      DoctorProfile.countDocuments(),
      Appointment.countDocuments(),
      DoctorProfile.countDocuments({ approvalStatus: "pending" }),
      Appointment.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);
  res.json({
    stats: {
      patients,
      doctors,
      appointments,
      pendingApprovals: pending,
      statuses: Object.fromEntries(byStatus.map((x) => [x._id, x.count])),
    },
  });
});
export const doctors = asyncHandler(async (req, res) => {
  const list = await DoctorProfile.find()
    .populate("user", "name email phone isBlocked")
    .populate("specialty", "name")
    .sort({ createdAt: -1 });
  res.json({ doctors: list });
});
export const updateDoctor = asyncHandler(async (req, res) => {
  const d = await DoctorProfile.findById(req.params.id);
  if (!d) return res.status(404).json({ message: "Doctor not found" });
  const fields = [
    "specialty",
    "qualification",
    "experience",
    "fees",
    "bio",
    "approvalStatus",
    "rejectionReason",
  ];
  fields.forEach((k) => {
    if (req.body[k] !== undefined) d[k] = req.body[k];
  });
  await d.save();
  res.json({ doctor: d });
});
export const approveDoctor = asyncHandler(async (req, res) => {
  const d = await DoctorProfile.findByIdAndUpdate(
    req.params.id,
    { approvalStatus: "approved", rejectionReason: "" },
    { new: true },
  );
  if (!d) return res.status(404).json({ message: "Doctor not found" });
  res.json({ doctor: d });
});
export const rejectDoctor = asyncHandler(async (req, res) => {
  const d = await DoctorProfile.findByIdAndUpdate(
    req.params.id,
    {
      approvalStatus: "rejected",
      rejectionReason: req.body.reason || "Application rejected",
    },
    { new: true },
  );
  if (!d) return res.status(404).json({ message: "Doctor not found" });
  res.json({ doctor: d });
});
export const blockDoctor = asyncHandler(async (req, res) => {
  const d = await DoctorProfile.findById(req.params.id);
  if (!d) return res.status(404).json({ message: "Doctor not found" });
  const u = await User.findById(d.user);
  u.isBlocked = Boolean(req.body.blocked);
  await u.save();
  res.json({ message: "Doctor account updated" });
});
export const deleteDoctor = asyncHandler(async (req, res) => {
  const d = await DoctorProfile.findById(req.params.id);
  if (!d) return res.status(404).json({ message: "Doctor not found" });
  await Promise.all([
    User.findByIdAndDelete(d.user),
    Appointment.deleteMany({ doctor: d._id }),
    d.deleteOne(),
  ]);
  res.json({ message: "Doctor deleted" });
});
export const patients = asyncHandler(async (req, res) => {
  const list = await User.find({ role: "patient" })
    .select("-password")
    .sort({ createdAt: -1 });
  res.json({ patients: list });
});
export const updatePatient = asyncHandler(async (req, res) => {
  const p = await User.findOneAndUpdate(
    { _id: req.params.id, role: "patient" },
    { name: req.body.name, phone: req.body.phone },
    { new: true, runValidators: true },
  ).select("-password");
  if (!p) return res.status(404).json({ message: "Patient not found" });
  res.json({ patient: p });
});
export const blockPatient = asyncHandler(async (req, res) => {
  const p = await User.findOneAndUpdate(
    { _id: req.params.id, role: "patient" },
    { isBlocked: Boolean(req.body.blocked) },
    { new: true },
  );
  if (!p) return res.status(404).json({ message: "Patient not found" });
  res.json({ message: "Patient account updated" });
});
export const deletePatient = asyncHandler(async (req, res) => {
  const p = await User.findOneAndDelete({
    _id: req.params.id,
    role: "patient",
  });
  if (!p) return res.status(404).json({ message: "Patient not found" });
  await Appointment.deleteMany({ patient: p._id });
  res.json({ message: "Patient deleted" });
});
export const specialties = asyncHandler(async (req, res) =>
  res.json({ specialties: await Specialty.find().sort({ name: 1 }) }),
);
export const createSpecialty = asyncHandler(async (req, res) =>
  res
    .status(201)
    .json({
      specialty: await Specialty.create({
        name: req.body.name,
        description: req.body.description,
      }),
    }),
);
export const updateSpecialty = asyncHandler(async (req, res) => {
  const s = await Specialty.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!s) return res.status(404).json({ message: "Specialty not found" });
  res.json({ specialty: s });
});
export const deleteSpecialty = asyncHandler(async (req, res) => {
  const used = await DoctorProfile.exists({ specialty: req.params.id });
  if (used)
    return res
      .status(409)
      .json({ message: "Specialty is assigned to doctors" });
  await Specialty.findByIdAndDelete(req.params.id);
  res.json({ message: "Specialty deleted" });
});
