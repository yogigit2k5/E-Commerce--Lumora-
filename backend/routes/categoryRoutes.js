const express = require("express");
const Category = require("../models/Category");

const router = express.Router();

router.get("/", async (req, res) => {
    try {

        const categories = await Category.find()
            .sort({ name: 1 });

        res.json({
            success: true,
            total: categories.length,
            categories
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch categories"
        });

    }
});

module.exports = router;