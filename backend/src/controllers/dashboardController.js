import pool from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getStats = asyncHandler(async (req, res) => {
    const [patients] = await pool.query(
        "SELECT COUNT(*) AS total FROM patients"
    );

    const [doctors] = await pool.query(
        "SELECT COUNT(*) AS total FROM doctors"
    );

    const [appointments] = await pool.query(
        "SELECT COUNT(*) AS total FROM appointments"
    );

    const [departments] = await pool.query(
        "SELECT COUNT(*) AS total FROM departments"
    );

    res.json({
        success: true,
        stats: {
            patients: patients[0].total,
            doctors: doctors[0].total,
            appointments: appointments[0].total,
            departments: departments[0].total
        }
    });
});