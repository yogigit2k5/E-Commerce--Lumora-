const express = require("express");
const mongoose = require("mongoose");

const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

const sendWishlist = async (req, res) => {

    const wishlist = await Wishlist.findOne({
        user: req.user._id
    }).populate({
        path: "products",
        populate: {
            path: "category",
            select: "name"
        }
    });

    const products =
        wishlist?.products.filter(Boolean) || [];

    res.json({
        success: true,
        products,
        count: products.length
    });
};

// GET WISHLIST

router.get("/", async (req, res) => {

    try {

        await sendWishlist(req, res);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to load wishlist"
        });
    }
});

// ADD PRODUCT

router.post("/", async (req, res) => {

    try {

        const { productId } = req.body;

        if (!mongoose.isObjectIdOrHexString(productId)) {

            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {

            return res.status(404).json({
                message: "Product not found"
            });
        }

        await Wishlist.findOneAndUpdate(
            { user: req.user._id },
            {
                $addToSet: {
                    products: productId
                }
            },
            {
                upsert: true,
                new: true
            }
        );

        await sendWishlist(req, res);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to update wishlist"
        });
    }
});

// REMOVE PRODUCT

router.delete("/:productId", async (req, res) => {

    try {

        const { productId } = req.params;

        if (!mongoose.isObjectIdOrHexString(productId)) {

            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        await Wishlist.updateOne(
            { user: req.user._id },
            {
                $pull: {
                    products: productId
                }
            }
        );

        await sendWishlist(req, res);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to remove product"
        });
    }
});

module.exports = router;