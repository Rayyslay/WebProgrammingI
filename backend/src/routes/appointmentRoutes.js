import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/appointmentController.js";

export default createResourceRoutes(controller, "appointments", [
    "admin", "doctor", "receptionist"
]);