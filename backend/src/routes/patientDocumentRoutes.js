import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/patientDocumentController.js";

export default createResourceRoutes(controller, "patient_documents", [
    "admin", "doctor"
]);