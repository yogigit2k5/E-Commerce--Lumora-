const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");

const User = require("../models/User");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Try again later."
    }
});

const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1d"
        }
    );
};

const publicUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address
});


// ==========================
// REGISTER
// ==========================

router.post("/register", authLimiter, async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim()
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (name.trim().length > 100 || email.length > 254) {
            return res.status(400).json({
                message: "Name or email is too long"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Enter a valid email address"
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must have at least 8 characters and at most 72 bytes"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "customer"
        });

        res.status(201).json({
            message: "Account created successfully",
            token: generateToken(user._id),
            user: publicUser(user)
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});


// ==========================
// LOGIN
// ==========================

router.post("/login", authLimiter, async (req, res) => {
    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Enter a valid email and password"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (
            !user ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.json({
            message: "Login successful",
            token: generateToken(user._id),
            user: publicUser(user)
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Login failed"
        });
    }
});


// ==========================
// GET CURRENT USER
// ==========================

router.get("/me", protect, (req, res) => {

    res.json({
        user: publicUser(req.user)
    });
});


// ==========================
// UPDATE PROFILE
// ==========================

router.put("/profile", protect, async (req, res) => {
    try {

        const { name, phone, address } = req.body;

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.length > 100
            ) {
                return res.status(400).json({
                    message: "Enter a valid name"
                });
            }

            req.user.name = name.trim();
        }

        if (phone !== undefined) {

            if (
                typeof phone !== "string" ||
                (phone && !/^\d{10}$/.test(phone))
            ) {
                return res.status(400).json({
                    message: "Enter a valid 10-digit phone number"
                });
            }

            req.user.phone = phone;
        }

        if (address !== undefined) {

            if (
                !address ||
                typeof address !== "object" ||
                Array.isArray(address)
            ) {
                return res.status(400).json({
                    message: "Invalid address"
                });
            }

            const fields = [
                "street", "city", "state", "pincode"
            ];

            for (const field of fields) {

                if (
                    typeof address[field] !== "string" ||
                    address[field].length > 200
                ) {
                    return res.status(400).json({
                        message: `Invalid ${field}`
                    });
                }
            }

            if (
                address.pincode &&
                !/^\d{6}$/.test(address.pincode)
            ) {
                return res.status(400).json({
                    message: "Enter a valid 6-digit pincode"
                });
            }

            req.user.address = {
                street: address.street.trim(),
                city: address.city.trim(),
                state: address.state.trim(),
                pincode: address.pincode.trim(),
                country: "India"
            };
        }

        const updatedUser = await req.user.save();

        res.json({
            message: "Profile updated successfully",
            user: publicUser(updatedUser)
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: "Unable to update profile"
        });
    }
});


// ==========================
// VERIFY ADMIN ACCESS
// ==========================

router.get(
    "/admin-check",
    protect,
    adminOnly,
    (req, res) => {

        res.json({
            message: "Admin access granted",
            user: publicUser(req.user)
        });
    }
);

module.exports = router;