require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

const categories = [
    {
        name: "Skincare",
        description: "Healthy and glowing skin essentials"
    },
    {
        name: "Makeup",
        description: "Enhance your everyday beauty"
    },
    {
        name: "Haircare",
        description: "Nourishment for beautiful hair"
    },
    {
        name: "Fragrance",
        description: "Discover your signature scent"
    },
    {
        name: "Body Care",
        description: "Everyday self-care essentials"
    },
    {
        name: "Beauty Tools",
        description: "Upgrade your beauty routine"
    }
];

// Format:
// Name, Selling Price, Original Price, Stock, Description

const productData = {
    "Skincare": [
        [
            "Vitamin C Glow Serum", 599, 799, 45,
            "A lightweight brightening facial serum."
        ],
        [
            "Hyaluronic Hydration Serum", 699, 899, 32,
            "A hydrating serum for daily skincare."
        ],
        [
            "Rose Water Face Mist", 299, 399, 60,
            "A refreshing rose-infused facial mist."
        ],
        [
            "Daily SPF 50 Sunscreen", 549, 699, 50,
            "Lightweight sunscreen for everyday use."
        ],
        [
            "Gentle Foaming Cleanser", 349, 449, 40,
            "A gentle cleanser for daily use."
        ],
        [
            "Ceramide Barrier Cream", 749, 999, 25,
            "A nourishing facial moisturizer."
        ]
    ],

    "Makeup": [
        [
            "Velvet Matte Lipstick", 399, 599, 55,
            "A rich matte lipstick with a velvet finish."
        ],
        [
            "Soft Glow Foundation", 899, 1199, 30,
            "A buildable foundation with a natural finish."
        ],
        [
            "Peach Bloom Blush", 449, 599, 38,
            "A soft peach blush for everyday makeup."
        ],
        [
            "Volume Lash Mascara", 499, 649, 42,
            "A volumizing black mascara."
        ],
        [
            "Nude Eyeshadow Palette", 999, 1499, 20,
            "A collection of versatile neutral shades."
        ],
        [
            "Crystal Shine Lip Gloss", 299, 399, 65,
            "A glossy lip product with a smooth finish."
        ]
    ],

    "Haircare": [
        [
            "Argan Repair Shampoo", 549, 699, 35,
            "A nourishing shampoo with argan oil."
        ],
        [
            "Silk Smooth Conditioner", 499, 649, 40,
            "A smoothing conditioner for everyday care."
        ],
        [
            "Rosemary Hair Oil", 399, 549, 48,
            "A botanical oil for your haircare routine."
        ],
        [
            "Keratin Hair Mask", 699, 999, 23,
            "A deep-conditioning hair mask."
        ],
        [
            "Frizz Control Hair Serum", 449, 599, 30,
            "A lightweight finishing serum."
        ],
        [
            "Scalp Refresh Scrub", 599, 799, 0,
            "An exfoliating scalp care product."
        ]
    ],

    "Fragrance": [
        [
            "Midnight Bloom Perfume", 1299, 1799, 22,
            "A floral fragrance with warm base notes."
        ],
        [
            "Vanilla Dream Body Mist", 499, 699, 50,
            "A sweet vanilla-inspired body mist."
        ],
        [
            "Rose Aura Eau de Parfum", 1499, 1999, 18,
            "An elegant rose-based fragrance."
        ],
        [
            "Ocean Whisper Perfume", 1199, 1599, 24,
            "A fresh aquatic-inspired fragrance."
        ],
        [
            "Golden Amber Perfume", 1599, 2199, 15,
            "A warm amber fragrance."
        ],
        [
            "Cherry Blossom Mist", 449, 599, 35,
            "A light floral body mist."
        ]
    ],

    "Body Care": [
        [
            "Shea Butter Body Lotion", 449, 599, 45,
            "A rich moisturizing body lotion."
        ],
        [
            "Coffee Body Scrub", 399, 549, 32,
            "An exfoliating coffee body scrub."
        ],
        [
            "Lavender Body Wash", 349, 499, 50,
            "A lavender-scented daily body wash."
        ],
        [
            "Coconut Body Butter", 599, 799, 28,
            "A creamy moisturizing body butter."
        ],
        [
            "Almond Hand Cream", 249, 349, 60,
            "A compact nourishing hand cream."
        ],
        [
            "Aloe Vera Body Gel", 299, 399, 42,
            "A lightweight refreshing body gel."
        ]
    ],

    "Beauty Tools": [
        [
            "Professional Makeup Brush Set", 899, 1299, 25,
            "A versatile set of makeup brushes."
        ],
        [
            "Rose Quartz Facial Roller", 599, 899, 20,
            "A facial massage roller."
        ],
        [
            "Jade Gua Sha Tool", 499, 699, 28,
            "A smooth facial massage tool."
        ],
        [
            "Beauty Blender Sponge", 199, 299, 70,
            "A soft sponge for makeup application."
        ],
        [
            "Precision Eyelash Curler", 299, 449, 35,
            "A curved tool for styling eyelashes."
        ],
        [
            "LED Travel Makeup Mirror", 999, 1499, 0,
            "A compact illuminated makeup mirror."
        ]
    ]
};

const seedDatabase = async () => {
    try {
        await connectDB();

        console.log("Seeding LUMORA database...");

        // Create or update categories
        for (const category of categories) {
            await Category.findOneAndUpdate(
                { name: category.name },
                { $set: category },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );
        }

        const savedCategories = await Category.find();

        const categoryMap = {};

        savedCategories.forEach(category => {
            categoryMap[category.name] = category._id;
        });

        // Create products
        let productCount = 0;

        for (const [categoryName, items] of Object.entries(productData)) {
            for (let i = 0; i < items.length; i++) {

                const [
                    name,
                    price,
                    originalPrice,
                    stock,
                    description
                ] = items[i];

                const sku =
                    categoryName.replace(/\s/g, "").toUpperCase()
                    + "-" + (i + 1);

                await Product.findOneAndUpdate(
                    { sku },
                    {
                        $setOnInsert: {
                            sku,
                            name,
                            brand: "LUMORA",
                            description,
                            category: categoryMap[categoryName],
                            price,
                            originalPrice,
                            stock,
                            image: "",
                            rating: 0,
                            numReviews: 0,
                            featured: i === 0 || i === 1
                        }
                    },
                    {
                        upsert: true,
                        new: true,
                        runValidators: true
                    }
                );

                productCount++;
            }
        }

        // Create a development admin account
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (adminEmail && adminPassword) {

            const existingAdmin = await User.findOne({
                email: adminEmail
            });

            if (!existingAdmin) {

                const hashedPassword = await bcrypt.hash(
                    adminPassword,
                    12
                );

                await User.create({
                    name: "Lumora Admin",
                    email: adminEmail,
                    password: hashedPassword,
                    role: "admin"
                });

                console.log("Admin account created.");

            } else {
                console.log("Admin email already exists.");
            }

        } else {
            console.log("Admin skipped: credentials not configured.");
        }

        console.log("----------------------------");
        console.log("Database seeded successfully!");
        console.log("Categories:", categories.length);
        console.log("Products processed:", productCount);
        console.log("Total products:", await Product.countDocuments());
        console.log("----------------------------");

    } catch (error) {

        console.error("Seeding error:", error.message);
        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }
};

seedDatabase();