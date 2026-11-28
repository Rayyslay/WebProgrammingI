import pool from "../config/db.js";

export const audit = (action, entityType) => {
    return (req, res, next) => {
        res.on("finish", async () => {
            if (!req.user || res.statusCode >= 400) return;

            try {
                await pool.execute(
                    `INSERT INTO audit_logs
                    (user_id, action, entity_type, entity_id, ip_address, created_at)
                    VALUES (?, ?, ?, ?, ?, NOW())`,
                    [
                        req.user.id,
                        action,
                        entityType,
                        req.params.id || null,
                        req.ip
                    ]
                );
            } catch (error) {
                console.error("Audit logging failed:", error.message);
            }
        });

        next();
    };
};