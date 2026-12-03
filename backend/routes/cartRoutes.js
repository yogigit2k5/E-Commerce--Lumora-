const express = require("express");
const mongoose = require("mongoose");

const Cart = require("../models/Cart");
const Product = require("../models/Product");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

const getCart = async (userId) => {

    const cart = await Cart.findOne({
        user: userId
    }).populate({
        path: "items.product",
        populate: {
            path: "category",
            select: "name"
        }
    });

    return cart?.items.filter(item => item.product) || [];
};

const sendCart = async (req, res) => {

    const items = await getCart(req.user._id);

    const subtotal = items.reduce(
        (total, item) =>
            total + item.product.price * item.quantity,
        0
    );

    const shipping = subtotal === 0 || subtotal >= 999
        ? 0
        : 49;

    res.json({
        success: true,
        items,
        count: items.reduce(
            (total, item) => total + item.quantity,
            0
        ),
        subtotal,
        shipping,
        total: subtotal + shipping
    });
};

// GET CURRENT CART

router.get("/", async (req, res) => {

    try {

        await sendCart(req, res);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to load cart"
        });
    }
});

// ADD OR UPDATE PRODUCT

router.post("/", async (req, res) => {

    try {

        const {
            productId,
            quantity = 1,
            replace = false
        } = req.body;

        if (
            !mongoose.isObjectIdOrHexString(productId) ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            typeof replace !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid product or quantity"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        await Cart.findOneAndUpdate(
            { user: req.user._id },
            {
                $setOnInsert: {
                    user: req.user._id,
                    items: []
                }
            },
            { upsert: true }
        );

        // Retry if another request changes the cart.

        for (let attempt = 0; attempt < 5; attempt++) {

            const cart = await Cart.findOne({
                user: req.user._id
            });

            const items = cart.items.map(item => ({
                _id: item._id,
                product: item.product,
                quantity: item.quantity
            }));

            const existing = items.find(
                item => item.product.toString() === productId
            );

            const newQuantity = replace
                ? quantity
                : (existing?.quantity || 0) + quantity;

            if (newQuantity > product.stock) {
                return res.status(400).json({
                    message: `Only ${product.stock} units available`
                });
            }

            if (existing) {

                existing.quantity = newQuantity;

            } else {

                items.push({
                    product: productId,
                    quantity: newQuantity
                });
            }

            const result = await Cart.updateOne(
                {
                    _id: cart._id,
                    __v: cart.__v
                },
                {
                    $set: { items },
                    $inc: { __v: 1 }
                },
                { runValidators: true }
            );

            if (result.modifiedCount === 1) {
                return await sendCart(req, res);
            }
        }

        res.status(409).json({
            message: "Cart changed. Please try again."
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to update cart"
        });
    }
});

// REMOVE ONE PRODUCT

router.delete("/:productId", async (req, res) => {

    try {

        const { productId } = req.params;

        if (!mongoose.isObjectIdOrHexString(productId)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        await Cart.updateOne(
            { user: req.user._id },
            {
                $pull: {
                    items: { product: productId }
                },
                $inc: { __v: 1 }
            }
        );

        await sendCart(req, res);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to remove product"
        });
    }
});

// CLEAR ENTIRE CART

router.delete("/", async (req, res) => {

    try {

        await Cart.updateOne(
            { user: req.user._id },
            {
                $set: { items: [] },
                $inc: { __v: 1 }
            }
        );

        await sendCart(req, res);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to clear cart"
        });
    }
});

module.exports = router;