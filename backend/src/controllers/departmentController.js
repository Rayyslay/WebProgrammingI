import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "departments",
    primaryKey: "id",
    columns: ["name", "description"],
    searchable: ["name", "description"]
});

export const { getAll, getById, create, update, remove } = controller;