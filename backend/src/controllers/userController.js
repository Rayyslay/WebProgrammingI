import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "users",
    primaryKey: "id",
    columns: ["full_name", "email", "phone", "role", "is_active"],
    searchable: ["full_name", "email", "phone", "role"]
});

export const { getAll, getById, create, update, remove } = controller;