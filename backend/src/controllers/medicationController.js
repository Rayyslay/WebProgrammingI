import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "medications",
    primaryKey: "id",
    columns: [
        "name", "strength", "form", "description", "is_active"
    ],
    searchable: ["name", "strength", "form"]
});

export const { getAll, getById, create, update, remove } = controller;