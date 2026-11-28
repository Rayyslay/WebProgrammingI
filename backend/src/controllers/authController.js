
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};

// REGISTER
export const register = asyncHandler(async (req, res) => {
    const { full_name, email, password } = req.body;

    if (!full_name?.trim() || !email?.trim() || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 8 characters."
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const hashedPassword = await bcrypt.hash(
        password,
        Number(process.env.BCRYPT_ROUNDS || 12)
    );

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Check whether the email already exists
        const [existing] = await connection.execute(
            "SELECT id FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (existing.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Create the user
        const [userResult] = await connection.execute(
            `INSERT INTO users
            (full_name, email, password_hash, role, is_active)
            VALUES (?, ?, ?, 'patient', 1)`,
            [full_name.trim(), normalizedEmail, hashedPassword]
        );

        const userId = userResult.insertId;

        // Create the corresponding patient record
        await connection.execute(
            "INSERT INTO patients (user_id) VALUES (?)",
            [userId]
        );

        await connection.commit();

        const user = {
            id: userId,
            full_name: full_name.trim(),
            email: normalizedEmail,
            role: "patient"
        };

        res.status(201).json({
            success: true,
            message: "Account registered successfully.",
            token: generateToken(user),
            user
        });

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
});

// LOGIN
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required."
        });
    }

    const [rows] = await pool.execute(
        `SELECT id, full_name, email, password_hash, role, is_active
         FROM users
         WHERE email = ?
         LIMIT 1`,
        [email.trim().toLowerCase()]
    );

    const user = rows[0];

    if (
        !user ||
        !user.is_active ||
        !(await bcrypt.compare(password, user.password_hash))
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password."
        });
    }

    delete user.password_hash;

    res.json({
        success: true,
        token: generateToken(user),
        user
    });
});

// GET CURRENT USER
export const getMe = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});
