import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "notifications",
    primaryKey: "id",
    columns: ["user_id", "title", "message", "is_read"],
    searchable: ["title", "message"]
});

export const { getAll, getById, create, update, remove } = controller;