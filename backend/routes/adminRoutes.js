const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order");
const Review = require("../models/Review");
const Cart = require("../models/Cart");
const Wishlist = require("../models/Wishlist");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Every route requires administrator access
router.use(protect, adminOnly);

const fail = (message, status = 400) => {
    const error = new Error(message);
    error.status = status;
    throw error;
};

const safe = (handler) => async (req, res) => {
    try {
        await handler(req, res);
    } catch (error) {
        console.error(error.message);

        res.status(
            error.code === 11000
                ? 409
                : error.status ||
                  (error.name === "ValidationError" ? 400 : 500)
        ).json({
            message: error.code === 11000
                ? "A record with these details already exists"
                : error.status || error.name === "ValidationError"
                    ? error.message
                    : "Unable to complete operation"
        });
    }
};

const validateId = (id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        fail("Invalid record ID");
    }
};


// ==============================
// DASHBOARD STATISTICS
// ==============================

router.get("/dashboard", safe(async (req, res) => {

    const [
        totalProducts,
        totalCustomers,
        totalOrders,
        paidSales,
        orderStatuses,
        lowStockProducts,
        recentOrders
    ] = await Promise.all([

        Product.countDocuments(),

        User.countDocuments({ role: "customer" }),

        Order.countDocuments(),

        Order.aggregate([
            {
                $match: {
                    paymentStatus: "Paid",
                    orderStatus: {
                        $in: [
                            "Confirmed",
                            "Processing",
                            "Shipped",
                            "Delivered"
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$totalAmount" }
                }
            }
        ]),

        Order.aggregate([
            {
                $group: {
                    _id: "$orderStatus",
                    count: { $sum: 1 }
                }
            }
        ]),

        Product.find({
            stock: { $lte: 5 }
        })
            .select("name stock sku")
            .sort({ stock: 1 }),

        Order.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 })
            .limit(5)

    ]);

    res.json({
        totalProducts,
        totalCustomers,
        totalOrders,
        totalRevenue: paidSales[0]?.total || 0,
        orderStatuses,
        lowStockProducts,
        recentOrders
    });
}));


// ==============================
// PRODUCT MANAGEMENT
// ==============================

router.get("/products", safe(async (req, res) => {

    const products = await Product.find()
        .populate("category", "name")
        .sort({ createdAt: -1 });

    res.json({ products });
}));


const validateProduct = async (body) => {

    const {
        name,
        sku,
        brand,
        description,
        category,
        price,
        originalPrice,
        stock,
        image = "",
        featured = false
    } = body;

    for (const value of [name, sku, brand, description]) {

        if (
            typeof value !== "string" ||
            !value.trim()
        ) {
            fail("Complete all required product fields");
        }
    }

    validateId(category);

    if (!(await Category.exists({ _id: category }))) {
        fail("Category does not exist");
    }

    if (
        typeof price !== "number" ||
        typeof originalPrice !== "number" ||
        !Number.isFinite(price) ||
        !Number.isFinite(originalPrice) ||
        price < 0 ||
        originalPrice < price
    ) {
        fail("Enter valid product prices");
    }

    if (!Number.isInteger(stock) || stock < 0) {
        fail("Stock must be a non-negative integer");
    }

    if (
        typeof image !== "string" ||
        image.length > 2000 ||
        typeof featured !== "boolean"
    ) {
        fail("Invalid image or featured value");
    }

    if (
        image &&
        !/^https:\/\//i.test(image) &&
        !/^\/products\/[\w.-]+$/.test(image)
    ) {
        fail("Use an HTTPS image URL or local product image");
    }

    return {
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        brand: brand.trim(),
        description: description.trim(),
        category,
        price,
        originalPrice,
        stock,
        image,
        featured
    };
};


router.post("/products", safe(async (req, res) => {

    const data = await validateProduct(req.body);

    const product = await Product.create(data);

    res.status(201).json({
        message: "Product created successfully",
        product
    });
}));


router.put("/products/:id", safe(async (req, res) => {

    validateId(req.params.id);

    const data = await validateProduct(req.body);

    const product = await Product.findByIdAndUpdate(
        req.params.id,
        { $set: data },
        {
            new: true,
            runValidators: true
        }
    );

    if (!product) {
        fail("Product not found", 404);
    }

    res.json({
        message: "Product updated successfully",
        product
    });
}));


router.delete("/products/:id", safe(async (req, res) => {

    const id = req.params.id;

    validateId(id);

    const references = await Promise.all([
        Order.exists({ "items.product": id }),
        Cart.exists({ "items.product": id }),
        Wishlist.exists({ products: id }),
        Review.exists({ product: id })
    ]);

    if (references.some(Boolean)) {

        fail(
            "This product is referenced by shopping or order records. Set its stock to zero instead.",
            409
        );
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
        fail("Product not found", 404);
    }

    res.json({
        message: "Product deleted successfully"
    });
}));


// ==============================
// CATEGORY MANAGEMENT
// ==============================

router.get("/categories", safe(async (req, res) => {

    const categories = await Category.find()
        .sort({ name: 1 });

    res.json({ categories });
}));


router.post("/categories", safe(async (req, res) => {

    const { name, description = "" } = req.body;

    if (
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 100 ||
        typeof description !== "string" ||
        description.length > 500
    ) {
        fail("Enter valid category details");
    }

    const category = await Category.create({
        name: name.trim(),
        description: description.trim()
    });

    res.status(201).json({
        message: "Category created successfully",
        category
    });
}));


router.put("/categories/:id", safe(async (req, res) => {

    validateId(req.params.id);

    const { name, description = "" } = req.body;

    if (
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 100 ||
        typeof description !== "string" ||
        description.length > 500
    ) {
        fail("Enter valid category details");
    }

    const category = await Category.findByIdAndUpdate(
        req.params.id,
        {
            name: name.trim(),
            description: description.trim()
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!category) {
        fail("Category not found", 404);
    }

    res.json({
        message: "Category updated successfully",
        category
    });
}));


router.delete("/categories/:id", safe(async (req, res) => {

    validateId(req.params.id);

    const used = await Product.exists({
        category: req.params.id
    });

    if (used) {

        fail(
            "Move products to another category before deleting this category",
            409
        );
    }

    const category = await Category.findByIdAndDelete(
        req.params.id
    );

    if (!category) {
        fail("Category not found", 404);
    }

    res.json({
        message: "Category deleted successfully"
    });
}));


// ==============================
// ORDER MANAGEMENT
// ==============================

router.get("/orders", safe(async (req, res) => {

    const orders = await Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 });

    res.json({ orders });
}));


router.put("/orders/:id", safe(async (req, res) => {

    validateId(req.params.id);

    const { orderStatus } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
        fail("Order not found", 404);
    }

    const transitions = {
        Confirmed: ["Processing"],
        Processing: ["Shipped"],
        Shipped: ["Delivered"]
    };

    if (
        !transitions[order.orderStatus]?.includes(orderStatus)
    ) {
        fail("Invalid order status transition");
    }

    if (!order.inventoryDeducted) {
        fail("Inventory confirmation is required");
    }

    if (
        order.paymentMethod === "Razorpay" &&
        order.paymentStatus !== "Paid"
    ) {
        fail("Online payment must be verified first");
    }

    const updates = { orderStatus };

    // For this demonstration, COD is collected on delivery.
    if (
        orderStatus === "Delivered" &&
        order.paymentMethod === "COD"
    ) {
        updates.paymentStatus = "Paid";
    }

    const updatedOrder = await Order.findOneAndUpdate(
        {
            _id: order._id,
            orderStatus: order.orderStatus
        },
        { $set: updates },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedOrder) {
        fail("Order was updated. Refresh and try again.", 409);
    }

    res.json({
        message: "Order status updated",
        order: updatedOrder
    });
}));


// ==============================
// CUSTOMER MANAGEMENT
// ==============================

router.get("/customers", safe(async (req, res) => {

    const customers = await User.find({
        role: "customer"
    })
        .select("name email phone address createdAt")
        .sort({ createdAt: -1 });

    res.json({ customers });
}));


// ==============================
// REVIEW MANAGEMENT
// ==============================

router.get("/reviews", safe(async (req, res) => {

    const reviews = await Review.find()
        .populate("user", "name email")
        .populate("product", "name sku")
        .sort({ createdAt: -1 });

    res.json({ reviews });
}));


router.delete("/reviews/:id", safe(async (req, res) => {

    validateId(req.params.id);

    const review = await Review.findByIdAndDelete(
        req.params.id
    );

    if (!review) {
        fail("Review not found", 404);
    }

    const statistics = await Review.aggregate([
        {
            $match: {
                product: review.product
            }
        },
        {
            $group: {
                _id: "$product",
                average: { $avg: "$rating" },
                count: { $sum: 1 }
            }
        }
    ]);

    await Product.findByIdAndUpdate(
        review.product,
        {
            rating: statistics.length
                ? Number(statistics[0].average.toFixed(1))
                : 0,

            numReviews: statistics[0]?.count || 0
        }
    );

    res.json({
        message: "Review deleted successfully"
    });
}));

module.exports = router;