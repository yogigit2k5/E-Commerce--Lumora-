require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
require("./models/Category");
const Product = require("./models/Product");

const output = path.resolve(
    __dirname,
    "../frontend/public/products"
);

fs.mkdirSync(output, { recursive: true });

const palettes = {
    "Skincare": ["#E9DDFB", "#A98BCB"],
    "Makeup": ["#F8DCE8", "#C57898"],
    "Haircare": ["#DDE8D8", "#849D78"],
    "Fragrance": ["#F3E0D4", "#C69A75"],
    "Body Care": ["#F5E7C8", "#C4A375"],
    "Beauty Tools": ["#DCE6F8", "#BA8CA8"]
};

const escapeXML = value => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

function createImage(product) {

    const category = product.category?.name || "Skincare";

    const [background, color] =
        palettes[category] || palettes.Skincare;

    const name = product.name.toLowerCase();

    let shape;

    if (name.includes("lipstick")) {

        shape = `
            <rect x="190" y="220" width="120" height="220"
                rx="15" fill="#392746"/>
            <rect x="205" y="170" width="90" height="65"
                fill="#C6A47D"/>
            <path d="M215 170 V100 Q270 35 285 85 V170 Z"
                fill="${color}"/>
        `;

    } else if (
        /cream|scrub|mask|butter|blush/.test(name)
    ) {

        shape = `
            <rect x="100" y="240" width="300" height="200"
                rx="35" fill="url(#packaging)"/>
            <rect x="92" y="185" width="316" height="70"
                rx="15" fill="#B79B7A"/>
        `;

    } else if (name.includes("roller")) {

        shape = `
            <g transform="rotate(25 250 250)">
                <rect x="235" y="160" width="30" height="245"
                    rx="15" fill="#C6A47D"/>
                <rect x="150" y="95" width="200" height="85"
                    rx="42" fill="${color}"/>
            </g>
        `;

    } else if (name.includes("gua sha")) {

        shape = `
            <path d="M250 130
                C100 20 30 190 150 320
                L275 425
                Q420 330 400 200
                Q390 75 250 130 Z"
                fill="#8EB7A3"/>
        `;

    } else if (name.includes("brush set")) {

        shape = [150, 250, 350].map((x, i) => `
            <rect x="${x - 13}" y="${200 + i * 10}"
                width="26" height="230" rx="13"
                fill="#B99878"/>
            <ellipse cx="${x}" cy="${170 + i * 10}"
                rx="36" ry="65" fill="#70576B"/>
        `).join("");

    } else if (name.includes("sponge")) {

        shape = `
            <path d="M250 105
                C220 145 110 250 110 335
                C110 480 390 480 390 335
                C390 250 280 145 250 105 Z"
                fill="${color}"/>
        `;

    } else if (name.includes("mirror")) {

        shape = `
            <rect x="237" y="330" width="26" height="100"
                rx="10" fill="#B99878"/>
            <circle cx="250" cy="220" r="140"
                fill="#C6A47D"/>
            <circle cx="250" cy="220" r="125"
                fill="#E8EEF6"/>
            <circle cx="250" cy="220" r="110"
                fill="none" stroke="white" stroke-width="8"/>
        `;

    } else if (name.includes("curler")) {

        shape = `
            <g fill="none" stroke="#9A7F97" stroke-width="15">
                <path d="M140 150 Q250 65 360 150"/>
                <path d="M140 180 Q250 110 360 180"/>
                <path d="M170 180 L330 350"/>
                <path d="M330 180 L170 350"/>
                <ellipse cx="150" cy="380" rx="42" ry="48"/>
                <ellipse cx="350" cy="380" rx="42" ry="48"/>
            </g>
        `;

    } else if (name.includes("palette")) {

        shape = `
            <rect x="80" y="150" width="340" height="280"
                rx="20" fill="#4B344D"/>
            ${Array.from({ length: 12 }, (_, i) => `
                <circle
                    cx="${145 + (i % 4) * 70}"
                    cy="${210 + Math.floor(i / 4) * 75}"
                    r="25"
                    fill="${[
                        "#C9A18F", "#DDB7A7",
                        "#A67163", "#855A4F"
                    ][i % 4]}"/>
            `).join("")}
        `;

    } else {

        const wide = category === "Fragrance";
        const width = wide ? 210 : 160;
        const x = (500 - width) / 2;

        shape = `
            <rect x="210" y="80" width="80" height="90"
                rx="12" fill="#B79B7A"/>

            <rect x="${x}" y="155"
                width="${width}" height="285"
                rx="30" fill="url(#packaging)"/>

            <rect x="${x + 15}" y="230"
                width="${width - 30}" height="120"
                rx="5" fill="white" opacity=".45"/>

            <text x="250" y="280"
                text-anchor="middle"
                font-family="Georgia"
                font-size="22" fill="#392746">
                LUMORA
            </text>

            <text x="250" y="310"
                text-anchor="middle"
                font-size="12" fill="#392746">
                ${escapeXML(category.toUpperCase())}
            </text>
        `;
    }

    return `
        <svg xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 500 560">

            <defs>
                <linearGradient id="packaging"
                    x1="0" y1="0" x2="1" y2="1">
                    <stop stop-color="#FFFFFF"/>
                    <stop offset="1" stop-color="${color}"/>
                </linearGradient>
            </defs>

            <rect width="500" height="560"
                fill="${background}"/>

            <circle cx="250" cy="245" r="190"
                fill="white" opacity=".22"/>

            <ellipse cx="250" cy="442"
                rx="160" ry="20"
                fill="#21152F" opacity=".10"/>

            ${shape}

            <text x="250" y="485"
                text-anchor="middle"
                font-family="Georgia"
                font-size="24"
                letter-spacing="5"
                fill="#392746">
                LUMORA
            </text>

            <text x="250" y="520"
                text-anchor="middle"
                font-family="Arial"
                font-size="15"
                fill="#392746">
                ${escapeXML(product.name)}
            </text>

        </svg>
    `;
}

async function generate() {

    try {

        await connectDB();

        const products = await Product.find()
            .populate("category", "name");

        let count = 0;

        for (const product of products) {

            // Preserve genuine product images.
            if (product.image) continue;

            const filename =
                `${product._id.toString()}.svg`;

            fs.writeFileSync(
                path.join(output, filename),
                createImage(product),
                "utf8"
            );

            await Product.updateOne(
                { _id: product._id },
                {
                    $set: {
                        image: `/products/${filename}`
                    }
                }
            );

            count++;

            console.log("Generated:", product.name);
        }

        console.log("---------------------------");
        console.log(`Generated ${count} product images`);
        console.log("---------------------------");

    } catch (error) {

        console.error(error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
}

generate();