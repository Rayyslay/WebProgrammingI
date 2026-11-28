import pool from "../config/db.js";
import asyncHandler from "./asyncHandler.js";

const identifier = (value) => {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) {
        throw new Error("Invalid SQL identifier");
    }

    return `\`${value}\``;
};

const createResourceController = ({
    table,
    primaryKey,
    columns,
    searchable = []
}) => {
    const tableName = identifier(table);
    const primary = identifier(primaryKey);

    const allowedColumns = new Set(columns);

    const getAll = asyncHandler(async (req, res) => {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
        const offset = (page - 1) * limit;

        const search = String(req.query.search || "").trim();

        let whereClause = "";
        const params = [];

        if (search && searchable.length) {
            whereClause = `WHERE (${searchable
                .map(column => `${identifier(column)} LIKE ?`)
                .join(" OR ")})`;

            searchable.forEach(() => params.push(`%${search}%`));
        }

        const [count] = await pool.execute(
            `SELECT COUNT(*) AS total FROM ${tableName} ${whereClause}`,
            params
        );

        const [rows] = await pool.execute(
            `SELECT * FROM ${tableName} ${whereClause}
             ORDER BY ${primary} DESC
             LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        res.json({
            success: true,
            data: rows,
            pagination: {
                page,
                limit,
                total: count[0].total,
                pages: Math.ceil(count[0].total / limit)
            }
        });
    });

    const getById = asyncHandler(async (req, res) => {
        const [rows] = await pool.execute(
            `SELECT * FROM ${tableName} WHERE ${primary} = ?`,
            [req.params.id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Record not found."
            });
        }

        res.json({ success: true, data: rows[0] });
    });

    const create = asyncHandler(async (req, res) => {
        const entries = Object.entries(req.body).filter(
            ([key, value]) => allowedColumns.has(key) && value !== undefined
        );

        if (!entries.length) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided."
            });
        }

        const fields = entries.map(([key]) => identifier(key)).join(", ");
        const placeholders = entries.map(() => "?").join(", ");
        const values = entries.map(([, value]) => value);

        const [result] = await pool.execute(
            `INSERT INTO ${tableName} (${fields})
             VALUES (${placeholders})`,
            values
        );

        const [rows] = await pool.execute(
            `SELECT * FROM ${tableName} WHERE ${primary} = ?`,
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: "Record created successfully.",
            data: rows[0]
        });
    });

    const update = asyncHandler(async (req, res) => {
        const entries = Object.entries(req.body).filter(
            ([key, value]) =>
                key !== primaryKey &&
                allowedColumns.has(key) &&
                value !== undefined
        );

        if (!entries.length) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided."
            });
        }

        const assignments = entries
            .map(([key]) => `${identifier(key)} = ?`)
            .join(", ");

        const values = entries.map(([, value]) => value);

        const [result] = await pool.execute(
            `UPDATE ${tableName}
             SET ${assignments}
             WHERE ${primary} = ?`,
            [...values, req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Record not found."
            });
        }

        const [rows] = await pool.execute(
            `SELECT * FROM ${tableName} WHERE ${primary} = ?`,
            [req.params.id]
        );

        res.json({
            success: true,
            message: "Record updated successfully.",
            data: rows[0]
        });
    });

    const remove = asyncHandler(async (req, res) => {
        const [result] = await pool.execute(
            `DELETE FROM ${tableName} WHERE ${primary} = ?`,
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Record not found."
            });
        }

        res.json({
            success: true,
            message: "Record deleted successfully."
        });
    });

    return { getAll, getById, create, update, remove };
};

export default createResourceController;