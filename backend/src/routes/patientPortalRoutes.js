import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import * as controller from "../controllers/patientPortalController.js";

const router = Router();
router.use(protect, authorize("patient"));

router.get("/dashboard", controller.dashboard);
router.get("/appointments", controller.appointments);
router.post("/appointments", controller.bookAppointment);
router.patch("/appointments/:id/cancel", controller.cancelAppointment);
router.get("/medical-records", controller.medicalRecords);
router.get("/prescriptions", controller.prescriptions);
router.get("/lab-results", controller.labResults);
router.get("/documents", controller.documents);
router.post("/documents", controller.uploadDocument);
router.get("/documents/:id/download", controller.downloadDocument);
router.get("/billing", controller.billing);
router.get("/notifications", controller.notifications);
router.patch("/notifications/:id/read", controller.markNotificationRead);
router.get("/catalog", controller.catalog);
router.get("/profile", controller.profile);
router.put("/profile", controller.updateProfile);

export default router;
