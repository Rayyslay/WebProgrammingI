import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required."
        });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }

    const [users] = await pool.execute(
        `SELECT id, full_name, email, role, is_active
         FROM users
         WHERE id = ?
         LIMIT 1`,
        [decoded.id]
    );

    if (!users.length || !users[0].is_active) {
        return res.status(401).json({
            success: false,
            message: "User account is unavailable."
        });
    }

    req.user = users[0];
    next();
});

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to perform this action."
            });
        }

        next();
    };
};