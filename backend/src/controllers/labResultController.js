import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "lab_results",
    primaryKey: "id",
    columns: [
        "lab_order_id", "result_text", "attachment_path", "resulted_at"
    ],
    searchable: ["result_text"]
});

export const { getAll, getById, create, update, remove } = controller;