import createResourceRoutes from "../utils/createResourceRoutes.js";
import * as controller from "../controllers/doctorScheduleController.js";

export default createResourceRoutes(controller, "doctor_schedules", [
    "admin", "doctor"
]);