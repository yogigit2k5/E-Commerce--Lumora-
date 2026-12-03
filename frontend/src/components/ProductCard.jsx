import { useState } from "react";

import { Link } from "react-router-dom";

import {
    Star,
    Sparkles
} from "lucide-react";

import { categoryColors } from "../services/categoryColors";
import { getProductImage } from "../services/productImages";

import ShoppingActions from "./ShoppingActions";

function ProductCard({ product }) {

    const [imageError, setImageError] = useState(false);

    const category = product.category?.name || "Beauty";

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

                <ShoppingActions
                    product={product}
                    mode="wishlist"
                />

                <Link
                    to={`/product/${product._id}`}
                    className="product-image-link"
                >

                    {!imageError ? (

                        <img
                            src={getProductImage(product)}
                            alt={product.image
                                ? product.name
                                : `${category} illustration`}
                            loading="lazy"
                            onError={() => setImageError(true)}
                        />

                    ) : (

                        <div className="product-art">

                            <div className="art-glow" />

                            <div className="art-bottle">

                                <span className="bottle-cap" />

                                <Sparkles size={35} />

                                <strong>LUMORA</strong>

                                <small>{category}</small>

                            </div>

                        </div>

                    )}

                </Link>

            </div>

            <div className="product-info">

                <span className="product-category">
                    {category}
                </span>

                <Link to={`/product/${product._id}`}>

                    <h3>{product.name}</h3>

                </Link>

                <div className="product-rating">

                    <Star size={15} />

                    {product.numReviews > 0
                        ? `${product.rating.toFixed(1)} (${product.numReviews})`
                        : "Not yet reviewed"}

                </div>

                <div className="product-prices">

                    <strong>
                        ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    {product.originalPrice > product.price && (

                        <del>₹{product.originalPrice}</del>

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

                    <ShoppingActions product={product} />

                </div>

            </div>

        </article>
    );
}

export default ProductCard;