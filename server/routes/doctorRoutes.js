import { Router } from "express";

import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

import {
  listDoctors,
  getDoctor,
  myDoctorProfile,
  updateDoctorProfile,
  getAvailability,
  updateAvailability,
  availableSlots,
} from "../controllers/doctorController.js";

const r = Router();

// List approved doctors
r.get("/", protect, allowRoles("patient", "admin"), listDoctors);

// Doctor profile
r.get("/me/profile", protect, allowRoles("doctor"), myDoctorProfile);
r.put("/me/profile", protect, allowRoles("doctor"), updateDoctorProfile);

// Doctor availability and slots
r.get("/:id/slots", protect, allowRoles("patient"), availableSlots);
r.get("/:id/availability", protect, getAvailability);

r.get("/:id", protect, getDoctor);

export default r;
