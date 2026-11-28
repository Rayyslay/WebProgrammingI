import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/auditLogController.js";

export default createResourceRoutes(controller, "audit_logs", [
    "admin"
]);