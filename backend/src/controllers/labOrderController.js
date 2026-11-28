import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "lab_orders",
    primaryKey: "id",
    columns: [
        "patient_id", "doctor_id", "test_name", "instructions",
        "status", "ordered_at"
    ],
    searchable: ["test_name", "status"]
});

export const { getAll, getById, create, update, remove } = controller;