import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
  upsertPrescription,
  getPrescriptionByAppointment,
  myPrescriptions,
  doctorPrescriptions,
  adminPrescriptions,
  downloadPrescriptionPdf,
} from "../controllers/prescriptionController.js";

const r = Router();

r.get("/my", protect, allowRoles("patient"), myPrescriptions);
r.get("/doctor", protect, allowRoles("doctor"), doctorPrescriptions);
r.get("/", protect, allowRoles("admin"), adminPrescriptions);
r.get(
  "/appointment/:appointmentId",
  protect,
  getPrescriptionByAppointment,
);
r.get("/:id/pdf", protect, downloadPrescriptionPdf);
r.post("/:appointmentId", protect, allowRoles("doctor"), upsertPrescription);
r.put("/:appointmentId", protect, allowRoles("doctor"), upsertPrescription);

export default r;
