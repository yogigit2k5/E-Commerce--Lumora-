const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("LUMORA Backend is Running");
});

// Health check
app.get("/api/health", (req, res) => {

    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        message: "LUMORA API is running",
        database: connected ? "Connected" : "Disconnected"
    });
});

// Product and category APIs
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);

// Invalid routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Central error handler
app.use((err, req, res, next) => {

    console.error(err.message);

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        message: status === 400
            ? "Invalid request"
            : "Internal server error"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    await connectDB();

    app.listen(PORT, () => {
        console.log(
            `Server running on http://localhost:${PORT}`
        );
    });
};

startServer();