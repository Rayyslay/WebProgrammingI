import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/prescriptionController.js";

export default createResourceRoutes(controller, "prescriptions", [
    "admin", "doctor"
]);