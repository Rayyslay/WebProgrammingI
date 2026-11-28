import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "prescriptions",
    primaryKey: "id",
    columns: [
        "patient_id", "doctor_id", "consultation_id", "medication_id",
        "dosage", "frequency", "duration", "instructions", "prescribed_at"
    ],
    searchable: ["dosage", "frequency", "instructions"]
});

export const { getAll, getById, create, update, remove } = controller;