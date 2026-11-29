
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Place an order
router.post("/place", async (req, res) => {
    try {
        const { userId, deliveryAddress } = req.body;

        if (!userId || !deliveryAddress || !deliveryAddress.trim()) {
            return res.status(400).json({
                message: "User ID and delivery address are required"
            });
        }

        const cart = await Cart.findOne({ user: userId })
            .populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = item.product;

            if (!product || product.stock < item.quantity) {
                return res.status(400).json({
                    message: "Product unavailable or insufficient stock"
                });
            }

            totalAmount += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                quantity: item.quantity,
                price: product.price
            });
        }

        const order = await Order.create({
            user: userId,
            items: orderItems,
            totalAmount,
            deliveryAddress
        });

        for (const item of cart.items) {
            await Product.findByIdAndUpdate(
                item.product._id,
                { $inc: { stock: -item.quantity } }
            );
        }

        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// View user's orders
router.get("/:userId", async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.params.userId
        }).populate("items.product");

        res.json(orders);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
