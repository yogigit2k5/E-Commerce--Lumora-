const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config();

const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const authRoutes = require("./routes/authRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
    res.send("LUMORA Backend is Running");
});

app.get("/api/health", (req, res) => {

    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        message: "LUMORA API is running",
        database: connected
            ? "Connected"
            : "Disconnected"
    });
});

// API routes

app.use("/api/products", productRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
// Invalid routes

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});


// Error handler

app.use((err, req, res, next) => {

    console.error(err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        message: "Unable to process request"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32
    ) {
        console.error("Configure a strong JWT_SECRET in .env");
        process.exit(1);
    }

    await connectDB();

    app.listen(PORT, () => {

        console.log(
            `Server running on http://localhost:${PORT}`
        );
    });
};

startServer();