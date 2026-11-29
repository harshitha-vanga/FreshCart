
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("Welcome to FreshCart Grocery Store API!");
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        message: "FreshCart Backend is Working Successfully!"
    });
});

// Product APIs
app.use("/api/products", productRoutes);

// Authentication APIs
app.use("/api/auth", authRoutes);

// Cart APIs
app.use("/api/cart", cartRoutes);

// Order APIs
app.use("/api/orders", orderRoutes);

// Server Port
const PORT = process.env.PORT || 5050;

// Start Server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, "127.0.0.1", () => {
        console.log(`FreshCart server running on port ${PORT}`);
    });
};

startServer();
