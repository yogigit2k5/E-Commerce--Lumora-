const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// Get all products with optional filters
router.get("/", async (req, res) => {
    try {

        const {
            search,
            category,
            sort,
            featured,
            minPrice,
            maxPrice
        } = req.query;

        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 12);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        const filter = {};

        // Search by product name or brand
        if (search) {

            if (typeof search !== "string" || search.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid search query"
                });
            }

            const safeSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                {
                    name: {
                        $regex: safeSearch,
                        $options: "i"
                    }
                },
                {
                    brand: {
                        $regex: safeSearch,
                        $options: "i"
                    }
                }
            ];
        }

        // Category filter
        if (category) {

            if (!mongoose.isObjectIdOrHexString(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            filter.category = category;
        }

        // Featured products
        if (featured === "true") {
            filter.featured = true;
        }

        // Price filter
        if (minPrice !== undefined || maxPrice !== undefined) {

            const min = minPrice === undefined
                ? 0
                : Number(minPrice);

            const max = maxPrice === undefined
                ? Number.MAX_SAFE_INTEGER
                : Number(maxPrice);

            if (
                !Number.isFinite(min) ||
                !Number.isFinite(max) ||
                min < 0 ||
                max < min
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid price range"
                });
            }

            filter.price = {
                $gte: min,
                $lte: max
            };
        }

        // Sorting
        let sortOption = { createdAt: -1, _id: -1 };

        if (sort === "price-low") {
            sortOption = { price: 1, _id: 1 };
        }

        if (sort === "price-high") {
            sortOption = { price: -1, _id: 1 };
        }

        if (sort === "rating") {
            sortOption = { rating: -1, _id: 1 };
        }

        if (sort === "name") {
            sortOption = { name: 1, _id: 1 };
        }

        const total = await Product.countDocuments(filter);

        const products = await Product.find(filter)
            .populate("category", "name")
            .sort(sortOption)
            .skip((page - 1) * limit)
            .limit(limit);

        res.json({
            success: true,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            products
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch products"
        });

    }
});

// Get single product
router.get("/:id", async (req, res) => {
    try {

        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(
            req.params.id
        ).populate("category", "name");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            product
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch product"
        });

    }
});

module.exports = router;