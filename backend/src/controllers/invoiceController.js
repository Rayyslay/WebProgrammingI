import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "invoices",
    primaryKey: "id",
    columns: [
        "patient_id", "appointment_id", "invoice_number", "amount",
        "status", "issued_at", "due_at"
    ],
    searchable: ["invoice_number", "status"]
});

export const { getAll, getById, create, update, remove } = controller;