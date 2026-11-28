import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "audit_logs",
    primaryKey: "id",
    columns: ["user_id", "action", "entity_type", "entity_id", "ip_address"],
    searchable: ["action", "entity_type"]
});

export const { getAll, getById, create, update, remove } = controller;