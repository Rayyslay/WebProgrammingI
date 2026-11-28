import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import { notFound, errorHandler } from "./middleware/error.js";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

import userRoutes from "./routes/userRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import doctorScheduleRoutes from "./routes/doctorScheduleRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import consultationRoutes from "./routes/consultationRoutes.js";
import medicalRecordRoutes from "./routes/medicalRecordRoutes.js";
import diagnosisRoutes from "./routes/diagnosisRoutes.js";
import medicationRoutes from "./routes/medicationRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import labOrderRoutes from "./routes/labOrderRoutes.js";
import labResultRoutes from "./routes/labResultRoutes.js";
import patientDocumentRoutes from "./routes/patientDocumentRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import auditLogRoutes from "./routes/auditLogRoutes.js";
import patientPortalRoutes from "./routes/patientPortalRoutes.js";

dotenv.config();

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL?.split(",") || "http://localhost:5173",
    credentials: true
}));

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500
}));

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Medical Clinic Portal API is running."
    });
});

// Authentication
app.use("/api/auth", authRoutes);
app.use("/api/patient", patientPortalRoutes);

// Dashboard
app.use("/api/dashboard", dashboardRoutes);

// Resources
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/doctor-schedules", doctorScheduleRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/consultations", consultationRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/diagnoses", diagnosisRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/lab-orders", labOrderRoutes);
app.use("/api/lab-results", labResultRoutes);
app.use("/api/patient-documents", patientDocumentRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/audit-logs", auditLogRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
