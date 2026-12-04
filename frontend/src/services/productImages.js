const productImageMap = {
    "Vitamin C Glow Serum": "/products/vitamin-c-glow-serum.webp",
    "Hyaluronic Hydration Serum": "/products/hyaluronic-hydration-serum.webp",
    "Rose Water Face Mist": "/products/rose-water-face-mist.webp",
    "Daily SPF 50 Sunscreen": "/products/daily-spf-50-sunscreen.webp",
    "Gentle Foaming Cleanser": "/products/gentle-foaming-cleanser.webp",
    "Ceramide Barrier Cream": "/products/ceramide-barrier-cream.webp",

    "Velvet Matte Lipstick": "/products/velvet-matte-lipstick.webp",
    "Soft Glow Foundation": "/products/soft-glow-foundation.webp",
    "Peach Bloom Blush": "/products/peach-bloom-blush.webp",
    "Volume Lash Mascara": "/products/volume-lash-mascara.webp",
    "Nude Eyeshadow Palette": "/products/nude-eyeshadow-palette.webp",
    "Crystal Shine Lip Gloss": "/products/crystal-shine-lip-gloss.webp",

    "Argan Repair Shampoo": "/products/argan-repair-shampoo.webp",
    "Silk Smooth Conditioner": "/products/silk-smooth-conditioner.webp",
    "Rosemary Hair Oil": "/products/rosemary-hair-oil.webp",
    "Keratin Hair Mask": "/products/keratin-hair-mask.webp",
    "Frizz Control Hair Serum": "/products/frizz-control-hair-serum.webp",
    "Scalp Refresh Scrub": "/products/scalp-refresh-scrub.webp",

    "Midnight Bloom Perfume": "/products/midnight-bloom-perfume.webp",
    "Vanilla Dream Body Mist": "/products/vanilla-dream-body-mist.webp",
    "Rose Aura Eau de Parfum": "/products/rose-aura-eau-de-parfum.webp",
    "Ocean Whisper Perfume": "/products/ocean-whisper-perfume.webp",
    "Golden Amber Perfume": "/products/golden-amber-perfume.webp",
    "Cherry Blossom Mist": "/products/cherry-blossom-mist.webp",

    "Shea Butter Body Lotion": "/products/shea-butter-body-lotion.webp",
    "Coffee Body Scrub": "/products/coffee-body-scrub.webp",
    "Lavender Body Wash": "/products/lavender-body-wash.webp",
    "Coconut Body Butter": "/products/coconut-body-butter.webp",
    "Almond Hand Cream": "/products/almond-hand-cream.webp",
    "Aloe Vera Body Gel": "/products/aloe-vera-body-gel.webp",

    "Professional Makeup Brush Set": "/products/professional-makeup-brush-set.webp",
    "Rose Quartz Facial Roller": "/products/rose-quartz-facial-roller.webp",
    "Jade Gua Sha Tool": "/products/jade-gua-sha-tool.webp",
    "Beauty Blender Sponge": "/products/beauty-blender-sponge.webp",
    "Precision Eyelash Curler": "/products/precision-eyelash-curler.webp",
    "LED Travel Makeup Mirror": "/products/led-travel-makeup-mirror.webp"
};

const categoryFallbackMap = {
    "Skincare": "/products/category-skincare.webp",
    "Makeup": "/products/category-makeup.webp",
    "Haircare": "/products/category-haircare.webp",
    "Fragrance": "/products/category-fragrance.webp",
    "Body Care": "/products/category-body-care.webp",
    "Beauty Tools": "/products/category-beauty-tools.webp"
};

const categoryAltMap = {
    "Skincare": "skincare product packaging",
    "Makeup": "makeup product packaging",
    "Haircare": "haircare product packaging",
    "Fragrance": "fragrance bottle packaging",
    "Body Care": "body care product packaging",
    "Beauty Tools": "beauty tool product"
};

const isLegacyGeneratedSvg = (value = "") =>
    /\/products\/[a-f0-9]{24}\.svg$/i.test(value);

export const getProductImage = (product) => {
    if (!product) return "/products/placeholder.webp";

    if (productImageMap[product.name]) {
        return productImageMap[product.name];
    }

    if (
        typeof product.image === "string" &&
        product.image.trim() &&
        !isLegacyGeneratedSvg(product.image)
    ) {
        return product.image;
    }

    return (
        categoryFallbackMap[product.category?.name] ||
        "/products/placeholder.webp"
    );
};

export const getProductAlt = (product) => {
    if (!product) return "LUMORA beauty product";

    const category = product.category?.name || "Beauty";
    const descriptor =
        categoryAltMap[category] || "beauty product";

    return `${product.name} — ${descriptor} by LUMORA`;
};