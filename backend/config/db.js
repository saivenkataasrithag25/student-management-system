const mysql = require("mysql2/promise");
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../../.env")
});

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: undefined,
    flags: ["-FOUND_ROWS"],
    allowPublicKeyRetrieval: true
});

// Connect to MySQL
const connectDB = async () => {
    try {
        const connection = await pool.getConnection();

        console.log("MySQL Database Connected Successfully!");

        connection.release();
    } catch (error) {
        console.error("MySQL Connection Failed:", error.message);
        throw error;
    }
};

module.exports = { pool, connectDB };
