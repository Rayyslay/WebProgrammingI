import { Router } from "express";
import { getStats } from "../controllers/dashboardController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.get(
    "/stats",
    protect,
    authorize("admin", "doctor", "receptionist"),
    getStats
);

export default router;