
const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Add product to cart
router.post("/add", async (req, res) => {
    try {
        const { userId, productId, quantity } = req.body;

        if (!userId || !productId) {
            return res.status(400).json({
                message: "User ID and Product ID are required"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const qty = Number(quantity) || 1;

        if (!Number.isInteger(qty) || qty < 1 || qty > product.stock) {
            return res.status(400).json({
                message: "Invalid quantity or insufficient stock"
            });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({
                user: userId,
                items: []
            });
        }

        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            if (existingItem.quantity + qty > product.stock) {
                return res.status(400).json({
                    message: "Not enough stock available"
                });
            }

            existingItem.quantity += qty;
        } else {
            cart.items.push({
                product: productId,
                quantity: qty
            });
        }

        await cart.save();

        res.status(200).json({
            message: "Product added to cart",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// View user's cart
router.get("/:userId", async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.params.userId
        }).populate("items.product");

        if (!cart) {
            return res.json({
                message: "Cart is empty",
                items: []
            });
        }

        res.json(cart);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update product quantity
router.put("/update", async (req, res) => {
    try {
        const { userId, productId, quantity } = req.body;

        const qty = Number(quantity);

        if (!userId || !productId || !Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({
                message: "Valid user, product and quantity are required"
            });
        }

        const product = await Product.findById(productId);

        if (!product || qty > product.stock) {
            return res.status(400).json({
                message: "Product not found or insufficient stock"
            });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        item.quantity = qty;
        await cart.save();

        res.json({
            message: "Cart quantity updated",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Remove product from cart
router.delete("/remove", async (req, res) => {
    try {
        const { userId, productId } = req.body;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();

        res.json({
            message: "Product removed from cart",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
