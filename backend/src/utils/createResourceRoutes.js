import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { audit } from "../middleware/audit.js";

const createResourceRoutes = (controller, table, roles = ["admin"]) => {
    const router = Router();

    router.use(protect);

    router.get(
        "/",
        authorize(...roles),
        controller.getAll
    );

    router.get(
        "/:id",
        authorize(...roles),
        controller.getById
    );

    router.post(
        "/",
        authorize("admin"),
        audit("CREATE", table),
        controller.create
    );

    router.put(
        "/:id",
        authorize("admin"),
        audit("UPDATE", table),
        controller.update
    );

    router.delete(
        "/:id",
        authorize("admin"),
        audit("DELETE", table),
        controller.remove
    );

    return router;
};

export default createResourceRoutes;