import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "diagnoses",
    primaryKey: "id",
    columns: ["patient_id", "doctor_id", "consultation_id", "code", "description"],
    searchable: ["code", "description"]
});

export const { getAll, getById, create, update, remove } = controller;