import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/doctorController.js";

export default createResourceRoutes(controller, "doctors", [
    "admin", "doctor", "receptionist"
]);