import bcrypt from "bcryptjs";
import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Availability from "../models/Availability.js";
import token from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});
export const registerPatient = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password || password.length < 8)
    return res
      .status(400)
      .json({
        message: "Name, valid email and password (8+ characters) are required",
      });
  if (await User.exists({ email }))
    return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    phone,
    role: "patient",
  });
  res.status(201).json({ token: token(user), user: publicUser(user) });
});
export const registerDoctor = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    specialty,
    qualification,
    experience,
    fees,
  } = req.body;
  if (
    !name ||
    !email ||
    !password ||
    password.length < 8 ||
    !specialty ||
    !qualification ||
    experience === undefined ||
    fees === undefined
  )
    return res
      .status(400)
      .json({ message: "Complete all required doctor details" });
  if (await User.exists({ email }))
    return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    phone,
    role: "doctor",
  });
  try {
    const profile = await DoctorProfile.create({
      user: user._id,
      specialty,
      qualification,
      experience,
      fees,
    });
    await Availability.create({ doctor: profile._id });
  } catch (e) {
    await User.findByIdAndDelete(user._id);
    throw e;
  }
  res
    .status(201)
    .json({
      message: "Registration submitted. Wait for admin approval.",
      user: publicUser(user),
    });
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password)))
    return res.status(401).json({ message: "Invalid email or password" });
  if (user.isBlocked)
    return res.status(403).json({ message: "Your account is blocked" });
  const profile =
    user.role === "doctor"
      ? await DoctorProfile.findOne({ user: user._id })
      : null;
  res.json({
    token: token(user),
    user: { ...publicUser(user), approvalStatus: profile?.approvalStatus },
  });
});
export const me = asyncHandler(async (req, res) => {
  const user = publicUser(req.user);
  if (req.user.role === "doctor") {
    const p = await DoctorProfile.findOne({ user: req.user._id });
    user.approvalStatus = p?.approvalStatus;
  }
  res.json({ user });
});
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true },
  );
  res.json({ user: publicUser(user) });
});
