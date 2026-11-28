import createResourceController from "../utils/createResourceController.js";

const controller = createResourceController({
    table: "patients",
    primaryKey: "id",
    columns: [
        "user_id", "date_of_birth", "gender", "blood_type", "address",
        "emergency_contact_name", "emergency_contact_phone", "allergies"
    ],
    searchable: ["gender", "blood_type", "address", "allergies"]
});

export const { getAll, getById, create, update, remove } = controller;