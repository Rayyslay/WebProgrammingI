import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "doctor_schedules",
    primaryKey: "id",
    columns: [
        "doctor_id", "day_of_week", "start_time",
        "end_time", "slot_minutes", "is_available"
    ],
    searchable: ["day_of_week"]
});

export const { getAll, getById, create, update, remove } = controller;