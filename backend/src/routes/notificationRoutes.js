import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/notificationController.js";

export default createResourceRoutes(controller, "notifications", [
    "admin", "doctor", "patient", "receptionist"
]);