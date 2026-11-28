import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/labResultController.js";

export default createResourceRoutes(controller, "lab_results", [
    "admin", "doctor"
]);