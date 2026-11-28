import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "appointments",
    primaryKey: "id",
    columns: [
        "patient_id", "doctor_id", "appointment_at", "duration_minutes",
        "reason", "status", "created_by"
    ],
    searchable: ["status", "reason"]
});

export const { getAll, getById, create, update, remove } = controller;