import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "consultations",
    primaryKey: "id",
    columns: [
        "appointment_id", "doctor_id", "patient_id", "chief_complaint",
        "examination_notes", "treatment_plan", "follow_up_date"
    ],
    searchable: ["chief_complaint", "examination_notes"]
});

export const { getAll, getById, create, update, remove } = controller;