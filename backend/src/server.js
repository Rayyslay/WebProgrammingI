import dotenv from "dotenv";
import app from "./app.js";
import pool from "./config/db.js";

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    try {
        const connection = await pool.getConnection();

        await connection.ping();
        connection.release();

        console.log("MySQL database connected successfully.");

        const server = app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

        server.on("error", (error) => {
            if (error.code === "EADDRINUSE") {
                console.error(
                    `Port ${PORT} is already in use. Stop the other backend process or run this server with a different PORT.`
                );
            } else {
                console.error("Backend server error:", error.message);
            }

            process.exitCode = 1;
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();
