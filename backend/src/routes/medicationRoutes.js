import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/medicationController.js";

export default createResourceRoutes(controller, "medications", [
    "admin", "doctor", "receptionist"
]);