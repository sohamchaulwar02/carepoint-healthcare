import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
  createAppointment,
  myAppointments,
  doctorAppointments,
  adminAppointments,
  cancelAppointment,
  rescheduleAppointment,
  updateAppointmentStatus,
  getAppointmentQr,
  checkInAppointment,
} from "../controllers/appointmentController.js";

const r = Router();
r.post("/", protect, allowRoles("patient"), createAppointment);
r.post("/check-in", protect, allowRoles("doctor", "admin"), checkInAppointment);
r.get("/my", protect, allowRoles("patient"), myAppointments);
r.get("/doctor", protect, allowRoles("doctor"), doctorAppointments);
r.get("/", protect, allowRoles("admin"), adminAppointments);
r.get("/:id/qr", protect, getAppointmentQr);
r.put("/:id/cancel", protect, cancelAppointment);
r.put("/:id/reschedule", protect, allowRoles("patient"), rescheduleAppointment);
r.put(
  "/:id/status",
  protect,
  allowRoles("doctor", "admin"),
  updateAppointmentStatus,
);
export default r;
