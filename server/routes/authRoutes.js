import { Router } from "express";
import {
  registerPatient,
  registerDoctor,
  login,
  me,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
const r = Router();
r.post("/register", registerPatient);
r.post("/register/doctor", registerDoctor);
r.post("/login", login);
r.get("/me", protect, me);
r.put("/profile", protect, updateProfile);
export default r;
