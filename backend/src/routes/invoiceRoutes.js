import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/invoiceController.js";

export default createResourceRoutes(controller, "invoices", [
    "admin", "receptionist"
]);