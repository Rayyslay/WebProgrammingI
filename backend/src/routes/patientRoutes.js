import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/patientController.js";

export default createResourceRoutes(controller, "patients", [
    "admin", "doctor", "receptionist"
]);