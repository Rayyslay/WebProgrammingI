import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/medicalRecordController.js";

export default createResourceRoutes(controller, "medical_records", [
    "admin", "doctor"
]);