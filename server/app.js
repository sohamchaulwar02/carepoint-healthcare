import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import specialtyRoutes from "./routes/specialtyRoutes.js";
import symptomRoutes from "./routes/symptomRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";

import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timezone: "Asia/Kolkata",
  });
});

// Public specialties
app.use("/api/specialties", specialtyRoutes);

// Authentication
app.use("/api/auth", authRoutes);

// Doctor routes
app.use("/api/doctors", doctorRoutes);

// Availability routes
app.use("/api/availability", availabilityRoutes);

// Appointment routes
app.use("/api/appointments", appointmentRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Symptom checker routes
app.use("/api/symptoms", symptomRoutes);

// Digital prescription routes
app.use("/api/prescriptions", prescriptionRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
