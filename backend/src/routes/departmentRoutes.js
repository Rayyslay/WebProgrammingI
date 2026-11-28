import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/departmentController.js";

export default createResourceRoutes(controller, "departments");