import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "doctors",
    primaryKey: "id",
    columns: [
        "user_id", "department_id", "specialization", "license_number",
        "bio", "consultation_fee"
    ],
    searchable: ["specialization", "license_number"]
});

export const { getAll, getById, create, update, remove } = controller;