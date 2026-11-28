import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/labOrderController.js";

export default createResourceRoutes(controller, "lab_orders", [
    "admin", "doctor"
]);