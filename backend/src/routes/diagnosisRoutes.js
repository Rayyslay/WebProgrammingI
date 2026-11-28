import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/diagnosisController.js";

export default createResourceRoutes(controller, "diagnoses", [
    "admin", "doctor"
]);