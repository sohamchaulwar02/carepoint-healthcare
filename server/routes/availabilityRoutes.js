import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { updateAvailability } from "../controllers/doctorController.js";
const r = Router();
r.put("/me", protect, allowRoles("doctor"), updateAvailability);
export default r;
