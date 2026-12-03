import { categoryColors } from "../services/categoryColors";
import {
    Heart,
    Star,
    ShoppingBag,
    Droplets,
    Sparkles,
    Flower2,
    Brush,
    Waves
} from "lucide-react";

const categoryIcons = {
    "Skincare": Droplets,
    "Makeup": Sparkles,
    "Haircare": Waves,
    "Fragrance": Flower2,
    "Body Care": Heart,
    "Beauty Tools": Brush
};



function ProductCard({ product }) {

    const category = product.category?.name || "Beauty";

    const Icon = categoryIcons[category] || Sparkles;

    const discount = product.originalPrice > product.price
        ? Math.round(
            (1 - product.price / product.originalPrice) * 100
        )
        : 0;

    return (
        <article className="product-card">

            <div
                className="product-image"
                style={{
                    background: categoryColors[category]
                        || "#E8DDF9"
                }}
            >

                {discount > 0 && (
                    <span className="discount-badge">
                        -{discount}%
                    </span>
                )}

                <button
                    className="wishlist-button"
                    aria-label="Wishlist, coming soon"
                    title="Available in Phase 6"
                    disabled
                >
                    <Heart size={19} />
                </button>

                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                    />
                ) : (
                    <div className="product-art">

                        <div className="art-glow" />

                        <div className="art-bottle">
                            <span className="bottle-cap" />
                            <Icon size={35} strokeWidth={1.3} />
                            <strong>LUMORA</strong>
                            <small>{category}</small>
                        </div>

                    </div>
                )}

            </div>

            <div className="product-info">

                <span className="product-category">
                    {category}
                </span>

                <h3>{product.name}</h3>

                <div className="product-rating">
                    <Star size={15} />

                    {product.numReviews > 0
                        ? `${product.rating} (${product.numReviews})`
                        : "Not yet reviewed"}
                </div>

                <div className="product-prices">

                    <strong>
                        ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    {product.originalPrice > product.price && (
                        <del>
                            ₹{product.originalPrice.toLocaleString("en-IN")}
                        </del>
                    )}

                </div>

                <div className="product-bottom">

                    <span className={product.stock > 0
                        ? "in-stock"
                        : "out-of-stock"}>

                        {product.stock > 0
                            ? "In stock"
                            : "Out of stock"}

                    </span>

                    <button
                        className="add-cart-button"
                        aria-label="Add to cart, coming soon"
                        title="Available in Phase 6"
                        disabled
                    >
                        <ShoppingBag size={18} />
                    </button>

                </div>

            </div>

        </article>
    );
}

export default ProductCard;