import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/paymentController.js";

export default createResourceRoutes(controller, "payments", [
    "admin", "receptionist"
]);