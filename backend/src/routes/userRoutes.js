import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/userController.js";

export default createResourceRoutes(controller, "users");