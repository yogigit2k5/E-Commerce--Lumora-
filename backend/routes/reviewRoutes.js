const express = require("express");
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Product = require("../models/Product");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();


// GET REVIEWS FOR A PRODUCT

router.get("/:productId", async (req, res) => {

    try {

        const { productId } = req.params;

        if (!mongoose.isObjectIdOrHexString(productId)) {

            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const reviews = await Review.find({
            product: productId
        })
            .populate("user", "name")
            .sort({ createdAt: -1 })
            .limit(100);

        res.json({
            success: true,
            reviews
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to load reviews"
        });
    }
});


// CREATE A REVIEW

router.post("/:productId", protect, async (req, res) => {

    try {

        const { productId } = req.params;
        const { rating, comment } = req.body;

        if (!mongoose.isObjectIdOrHexString(productId)) {

            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {

            return res.status(400).json({
                message: "Rating must be between 1 and 5"
            });
        }

        if (
            typeof comment !== "string" ||
            !comment.trim() ||
            comment.length > 1000
        ) {

            return res.status(400).json({
                message: "Enter a valid review"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {

            return res.status(404).json({
                message: "Product not found"
            });
        }

        const existingReview = await Review.findOne({
            user: req.user._id,
            product: productId
        });

        if (existingReview) {

            return res.status(409).json({
                message: "You have already reviewed this product"
            });
        }

        await Review.create({
            user: req.user._id,
            product: productId,
            rating,
            comment: comment.trim()
        });

        const statistics = await Review.aggregate([
            {
                $match: {
                    product: product._id
                }
            },
            {
                $group: {
                    _id: "$product",
                    averageRating: { $avg: "$rating" },
                    count: { $sum: 1 }
                }
            }
        ]);

        if (statistics.length > 0) {

            await Product.findByIdAndUpdate(productId, {
                rating: Number(
                    statistics[0].averageRating.toFixed(1)
                ),
                numReviews: statistics[0].count
            });
        }

        res.status(201).json({
            success: true,
            message: "Review submitted successfully"
        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                message: "You have already reviewed this product"
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Unable to submit review"
        });
    }
});

module.exports = router;