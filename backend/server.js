const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();
const productsRoutes = require("./routes/products");

app.use(cors());
app.use(express.json());
app.use("/api/products", productsRoutes);

app.get("/", (req, res) => {
    res.send("Backend is running successfully!");
});

async function startServer() {
    try {
        await db.query("SELECT 1");

        console.log("MySQL connected successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
    }
}

startServer();