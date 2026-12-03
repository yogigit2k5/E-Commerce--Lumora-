const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    items: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        name: {
            type: String,
            required: true
        },
        image: String,
        price: {
            type: Number,
            required: true,
            min: 0
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isInteger
        }
    }],

    shippingAddress: {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        country: { type: String, default: "India" }
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    },

    shippingPrice: {
        type: Number,
        default: 0
    },

    discount: {
        type: Number,
        default: 0
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        enum: ["COD", "Razorpay"],
        default: "COD"
    },

    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid", "Failed", "Refunded"],
        default: "Pending"
    },

    orderStatus: {
        type: String,
        enum: [
            "Pending",
            "Confirmed",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ],
        default: "Pending"
    },

    paymentId: String,

    razorpayOrderId: String,

    checkoutKey: String,

    inventoryDeducted: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

orderSchema.index({
    user: 1,
    createdAt: -1
});

orderSchema.index(
    { razorpayOrderId: 1 },
    { unique: true, sparse: true }
);

orderSchema.index(
    { user: 1, checkoutKey: 1 },
    {
        unique: true,
        partialFilterExpression: {
            checkoutKey: { $type: "string" }
        }
    }
);

module.exports = mongoose.model("Order", orderSchema);