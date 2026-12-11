import { Router } from "express";
import Specialty from "../models/Specialty.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const r = Router();
r.get(
  "/",
  asyncHandler(async (req, res) =>
    res.json({
      specialties: await Specialty.find({ isActive: true }).sort({ name: 1 }),
    }),
  ),
);
export default r;
