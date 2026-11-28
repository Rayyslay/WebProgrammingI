import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "payments",
    primaryKey: "id",
    columns: [
        "invoice_id", "amount", "method", "reference", "paid_at"
    ],
    searchable: ["reference", "method"]
});

export const { getAll, getById, create, update, remove } = controller;