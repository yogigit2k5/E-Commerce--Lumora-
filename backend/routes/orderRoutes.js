const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const Razorpay = require("razorpay");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Serialize checkout operations in this local server.
const activeCheckouts = new Set();

const paymentEnabled = () => Boolean(
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    process.env.RAZORPAY_KEY_SECRET
);

const razorpayClient = () => new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

const fail = (message, status = 400) => {
    const error = new Error(message);
    error.status = status;
    throw error;
};

const handleError = (res, error) => {
    console.error(error.message);

    res.status(error.status || 500).json({
        message: error.status
            ? error.message
            : "Unable to process order. Please try again."
    });
};


// VALIDATE SHIPPING ADDRESS

const validateAddress = (address) => {

    const fields = [
        "fullName",
        "phone",
        "street",
        "city",
        "state",
        "pincode"
    ];

    const validated = {};

    for (const field of fields) {

        if (
            typeof address?.[field] !== "string" ||
            !address[field].trim() ||
            address[field].length > 200
        ) {
            fail(`Please enter a valid ${field}`);
        }

        validated[field] = address[field].trim();
    }

    if (!/^\d{10}$/.test(validated.phone)) {
        fail("Enter a valid 10-digit phone number");
    }

    if (!/^\d{6}$/.test(validated.pincode)) {
        fail("Enter a valid 6-digit pincode");
    }

    return {
        ...validated,
        country: "India"
    };
};


// CREATE ORDER SNAPSHOT FROM DATABASE

const prepareOrder = async (userId) => {

    const cart = await Cart.findOne({
        user: userId
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
        fail("Your cart is empty");
    }

    const items = [];

    for (const item of cart.items) {

        const product = item.product;

        if (!product) {
            fail("A product in your cart is no longer available");
        }

        if (
            !Number.isInteger(item.quantity) ||
            item.quantity < 1 ||
            item.quantity > product.stock
        ) {
            fail(`Insufficient stock for ${product.name}`);
        }

        items.push({
            product: product._id,
            name: product.name,
            image: product.image || "",
            price: product.price,
            quantity: item.quantity
        });
    }

    const subtotalPaise = items.reduce(
        (total, item) =>
            total + Math.round(item.price * 100) * item.quantity,
        0
    );

    const shippingPaise = subtotalPaise >= 99900
        ? 0
        : 4900;

    return {
        items,
        subtotal: subtotalPaise / 100,
        shippingPrice: shippingPaise / 100,
        totalAmount: (subtotalPaise + shippingPaise) / 100,
        discount: 0
    };
};


// CONFIRM ORDER AND DEDUCT INVENTORY

const confirmOrder = async (order, paymentId) => {

    if (order.inventoryDeducted) {
        return order;
    }

    const deducted = [];

    try {

        for (const item of order.items) {

            const result = await Product.updateOne(
                {
                    _id: item.product,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: {
                        stock: -item.quantity
                    }
                }
            );

            if (result.modifiedCount !== 1) {
                fail(`Insufficient stock for ${item.name}`, 409);
            }

            deducted.push(item);
        }

        order.inventoryDeducted = true;
        order.orderStatus = "Confirmed";

        if (paymentId) {
            order.paymentStatus = "Paid";
            order.paymentId = paymentId;
        }

        await order.save();

    } catch (error) {

        // Restore inventory if order confirmation fails.
        for (const item of deducted) {

            await Product.updateOne(
                { _id: item.product },
                {
                    $inc: {
                        stock: item.quantity
                    }
                }
            );
        }

        throw error;
    }

    // Remove purchased quantities from the cart.
    // Preserve additional products added during checkout.
    try {

        for (const item of order.items) {

            await Cart.updateOne(
                {
                    user: order.user,
                    "items.product": item.product
                },
                {
                    $inc: {
                        "items.$.quantity": -item.quantity,
                        __v: 1
                    }
                }
            );
        }

        await Cart.updateOne(
            { user: order.user },
            {
                $pull: {
                    items: {
                        quantity: { $lte: 0 }
                    }
                },
                $inc: { __v: 1 }
            }
        );

    } catch (error) {

        console.error("Cart cleanup failed:", error.message);
    }

    return order;
};


// CHECK AVAILABLE PAYMENT METHODS

router.get("/payment-config", protect, (req, res) => {

    res.json({
        razorpayEnabled: paymentEnabled()
    });
});


// CREATE ORDER

router.post("/", protect, async (req, res) => {

    const userId = req.user._id.toString();

    if (activeCheckouts.has(userId)) {

        return res.status(409).json({
            message: "An order is already being processed"
        });
    }

    activeCheckouts.add(userId);

    try {

        const {
            shippingAddress,
            paymentMethod,
            checkoutKey
        } = req.body;

        if (!["COD", "Razorpay"].includes(paymentMethod)) {
            fail("Invalid payment method");
        }

        if (
            typeof checkoutKey !== "string" ||
            !/^[a-f0-9-]{36}$/i.test(checkoutKey)
        ) {
            fail("Invalid checkout reference");
        }

        const address = validateAddress(shippingAddress);

        const existing = await Order.findOne({
            user: userId,
            checkoutKey
        });

        if (existing) {

            return res.status(200).json({
                order: existing,
                key: paymentEnabled()
                    ? process.env.RAZORPAY_KEY_ID
                    : null
            });
        }

        if (
            paymentMethod === "Razorpay" &&
            !paymentEnabled()
        ) {
            fail("Online test payments are not configured");
        }

        const orderData = await prepareOrder(userId);

        const order = new Order({
            user: userId,
            ...orderData,
            shippingAddress: address,
            paymentMethod,
            checkoutKey,
            paymentStatus: "Pending",
            orderStatus: "Pending"
        });

        if (paymentMethod === "COD") {

            await confirmOrder(order);

            return res.status(201).json({
                message: "Order placed successfully",
                order
            });
        }

        const paymentOrder = await razorpayClient()
            .orders.create({
                amount: Math.round(order.totalAmount * 100),
                currency: "INR",
                receipt: order._id.toString()
            });

        order.razorpayOrderId = paymentOrder.id;

        await order.save();

        res.status(201).json({
            message: "Payment order created",
            order,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {

        handleError(res, error);

    } finally {

        activeCheckouts.delete(userId);
    }
});


// VERIFY RAZORPAY PAYMENT

router.post("/verify-payment", protect, async (req, res) => {

    const userId = req.user._id.toString();

    if (activeCheckouts.has(userId)) {

        return res.status(409).json({
            message: "Payment is already being processed"
        });
    }

    activeCheckouts.add(userId);

    try {

        if (!paymentEnabled()) {
            fail("Online payments are not configured");
        }

        const {
            orderId,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !mongoose.isObjectIdOrHexString(orderId) ||
            typeof razorpay_payment_id !== "string" ||
            typeof razorpay_signature !== "string" ||
            !/^[a-f0-9]{64}$/i.test(razorpay_signature)
        ) {
            fail("Invalid payment information");
        }

        const order = await Order.findOne({
            _id: orderId,
            user: userId,
            paymentMethod: "Razorpay"
        });

        if (!order) {
            fail("Order not found", 404);
        }

        const expectedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                order.razorpayOrderId + "|" + razorpay_payment_id
            )
            .digest("hex");

        if (!crypto.timingSafeEqual(
            Buffer.from(expectedSignature, "hex"),
            Buffer.from(razorpay_signature, "hex")
        )) {
            fail("Payment signature verification failed");
        }

        if (order.paymentStatus === "Paid") {

            return res.json({
                message: "Payment already verified",
                order
            });
        }

        const client = razorpayClient();

        const payment = await client.payments.fetch(
            razorpay_payment_id
        );

        if (
            payment.order_id !== order.razorpayOrderId ||
            payment.amount !== Math.round(order.totalAmount * 100) ||
            payment.currency !== "INR" ||
            payment.status !== "captured"
        ) {
            fail("Payment has not been successfully captured");
        }

        try {

            await confirmOrder(
                order,
                razorpay_payment_id
            );

        } catch (error) {

            // Payment exists but inventory confirmation failed.
            // Preserve it for manual reconciliation.
            await Order.updateOne(
                { _id: order._id },
                {
                    $set: {
                        paymentStatus: "Paid",
                        paymentId: razorpay_payment_id,
                        orderStatus: "Pending",
                        inventoryDeducted: false
                    }
                }
            );

            fail(
                "Payment received, but order confirmation requires admin assistance.",
                409
            );
        }

        res.json({
            message: "Payment verified successfully",
            order
        });

    } catch (error) {

        handleError(res, error);

    } finally {

        activeCheckouts.delete(userId);
    }
});


// GET CUSTOMER ORDER HISTORY

router.get("/my", protect, async (req, res) => {

    try {

        const orders = await Order.find({
            user: req.user._id
        }).sort({
            createdAt: -1
        });

        res.json({
            orders
        });

    } catch (error) {

        handleError(res, error);
    }
});


// GET ONE ORDER

router.get("/:id", protect, async (req, res) => {

    try {

        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            fail("Invalid order ID");
        }

        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!order) {
            fail("Order not found", 404);
        }

        res.json({
            order
        });

    } catch (error) {

        handleError(res, error);
    }
});

module.exports = router;