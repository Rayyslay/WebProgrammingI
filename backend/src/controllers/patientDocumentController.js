import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "patient_documents",
    primaryKey: "id",
    columns: [
        "patient_id", "uploaded_by", "original_name", "stored_name",
        "mime_type", "size_bytes"
    ],
    searchable: ["original_name", "stored_name", "mime_type"]
});

export const { getAll, getById, create, update, remove } = controller;