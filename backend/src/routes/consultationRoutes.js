import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/consultationController.js";

export default createResourceRoutes(controller, "consultations", [
    "admin", "doctor"
]);