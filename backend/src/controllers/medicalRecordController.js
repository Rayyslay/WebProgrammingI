import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "medical_records",
    primaryKey: "id",
    columns: [
        "patient_id", "doctor_id", "record_type", "title", "details",
        "recorded_at"
    ],
    searchable: ["record_type", "title", "details"]
});

export const { getAll, getById, create, update, remove } = controller;