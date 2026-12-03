import ShoppingActions from "../components/ShoppingActions";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    Star,
    Minus,
    Plus,
    Truck,
    ShieldCheck,
    ArrowLeft,
    Sparkles
} from "lucide-react";

import { useAuth } from "../context/auth";

import {
    getProductById,
    getProducts,
    getReviews,
    createReview
} from "../services/api";

import { getProductImage } from "../services/productImages";
import ProductCard from "../components/ProductCard";

function ProductDetails() {

    const { id } = useParams();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [reviews, setReviews] = useState([]);

    const [quantity, setQuantity] = useState(1);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [imageError, setImageError] = useState(false);

    const [error, setError] = useState("");
    const [reviewError, setReviewError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        let active = true;

        const loadDetails = async () => {

            setLoading(true);
            setError("");
            setReviewError("");

            try {

                const data = await getProductById(id);

                if (!active) return;

                setProduct(data.product);

                const results = await Promise.allSettled([

                    getReviews(id),

                    getProducts({
                        category: data.product.category?._id,
                        limit: 5
                    })

                ]);

                if (!active) return;

                if (results[0].status === "fulfilled") {

                    setReviews(results[0].value.reviews);

                } else {

                    setReviewError("Unable to load reviews.");
                }

                if (results[1].status === "fulfilled") {

                    setRelated(
                        results[1].value.products
                            .filter(item => item._id !== id)
                            .slice(0, 4)
                    );
                }

            } catch (err) {

                if (active) {

                    setError(
                        err.response?.data?.message
                        || "Unable to load product"
                    );
                }

            } finally {

                if (active) setLoading(false);
            }
        };

        loadDetails();

        return () => {
            active = false;
        };

    }, [id, reload]);

    const submitReview = async (event) => {

        event.preventDefault();

        setReviewError("");
        setMessage("");
        setSubmitting(true);

        try {

            const data = await createReview(id, {
                rating,
                comment
            });

            setMessage(data.message);
            setComment("");
            setReload(previous => previous + 1);

        } catch (err) {

            setReviewError(
                err.response?.data?.message
                || "Unable to submit review"
            );

        } finally {

            setSubmitting(false);
        }
    };

    if (loading) {

        return (
            <main className="empty-state">
                Loading product...
            </main>
        );
    }

    if (error || !product) {

        return (

            <main className="empty-state">

                <h2>{error || "Product not found"}</h2>

                <Link to="/shop" className="primary-button">
                    Back to Shop
                </Link>

            </main>
        );
    }

    const discount = product.originalPrice > product.price
        ? Math.round(
            (1 - product.price / product.originalPrice) * 100
        )
        : 0;

    return (

        <main className="details-page">

            <Link to="/shop" className="details-back">
                <ArrowLeft size={18} />
                Back to Shop
            </Link>

            <section className="details-layout">

                <div className="details-image">

                    {discount > 0 && (

                        <span className="discount-badge">
                            {discount}% OFF
                        </span>

                    )}

                    {!imageError ? (

                        <img
                            src={getProductImage(product)}
                            alt={product.image
                                ? product.name
                                : "Beauty product illustration"}
                            onError={() => setImageError(true)}
                        />

                    ) : (

                        <div className="product-art">

                            <div className="art-bottle">
                                <span className="bottle-cap" />
                                <Sparkles size={40} />
                                <strong>LUMORA</strong>
                            </div>

                        </div>

                    )}

                </div>

                <div className="details-info">

                    <span className="section-label">
                        {product.category?.name}
                    </span>

                    <h1>{product.name}</h1>

                    <p className="details-brand">
                        By {product.brand}
                    </p>

                    <div className="product-rating">

                        <Star size={19} fill="#e3b85c" />

                        {product.numReviews > 0
                            ? `${product.rating.toFixed(1)} / 5`
                            : "Not yet rated"}

                        <span>
                            ({product.numReviews} reviews)
                        </span>

                    </div>

                    <div className="details-price">

                        <strong>₹{product.price}</strong>

                        {discount > 0 && (
                            <del>₹{product.originalPrice}</del>
                        )}

                    </div>

                    <p className="details-description">
                        {product.description}
                    </p>

                    <p className={product.stock > 0
                        ? "in-stock"
                        : "out-of-stock"}>

                        {product.stock > 0
                            ? `${product.stock} units available`
                            : "Currently out of stock"}

                    </p>

                    <div className="quantity-section">

                        <strong>Quantity</strong>

                        <div className="quantity-control">

                            <button
                                aria-label="Decrease quantity"
                                disabled={quantity <= 1 ||
                                    product.stock === 0}
                                onClick={() =>
                                    setQuantity(q => q - 1)}
                            >
                                <Minus size={18} />
                            </button>

                            <span>
                                {product.stock > 0
                                    ? quantity
                                    : 0}
                            </span>

                            <button
                                aria-label="Increase quantity"
                                disabled={quantity >= product.stock}
                                onClick={() =>
                                    setQuantity(q => q + 1)}
                            >
                                <Plus size={18} />
                            </button>

                        </div>

                    </div>

                    <div className="details-actions">

    <ShoppingActions
        product={product}
        quantity={quantity}
        mode="details"
    />

</div>

                    <div className="details-benefits">

                        <p>
                            <Truck size={19} />
                            Delivery across India
                        </p>

                        <p>
                            <ShieldCheck size={19} />
                            Secure checkout planned
                        </p>

                    </div>

                    <small className="details-sku">
                        SKU: {product.sku}
                    </small>

                </div>

            </section>

            <section className="reviews-section">

                <h2>Customer Reviews</h2>

                {reviews.length === 0 && (
                    <p>No reviews yet. Be the first!</p>
                )}

                {reviews.map(review => (

                    <article
                        key={review._id}
                        className="review-card"
                    >

                        <div className="review-header">

                            <strong>
                                {review.user?.name || "Customer"}
                            </strong>

                            <span className="review-stars">

                                {Array.from(
                                    { length: 5 },
                                    (_, i) => (

                                        <Star
                                            key={i}
                                            size={16}
                                            fill={i < review.rating
                                                ? "#e3b85c"
                                                : "none"}
                                        />

                                    )
                                )}

                            </span>

                        </div>

                        <p>{review.comment}</p>

                        <small>
                            {new Date(
                                review.createdAt
                            ).toLocaleDateString("en-IN")}
                        </small>

                    </article>

                ))}

                <div className="review-form">

                    <h3>Write a Review</h3>

                    {message && (
                        <div className="auth-success">
                            {message}
                        </div>
                    )}

                    {reviewError && (
                        <div className="auth-error" role="alert">
                            {reviewError}
                        </div>
                    )}

                    {user ? (

                        <form onSubmit={submitReview}>

                            <div className="rating-selector">

                                {[1, 2, 3, 4, 5].map(value => (

                                    <button
                                        type="button"
                                        key={value}
                                        aria-label={`${value} stars`}
                                        aria-pressed={rating === value}
                                        onClick={() => setRating(value)}
                                    >

                                        <Star
                                            size={28}
                                            fill={value <= rating
                                                ? "#e3b85c"
                                                : "none"}
                                        />

                                    </button>

                                ))}

                            </div>

                            <textarea
                                placeholder="Share your experience..."
                                aria-label="Your review"
                                value={comment}
                                onChange={e =>
                                    setComment(e.target.value)}
                                maxLength={1000}
                                required
                            />

                            <button
                                className="primary-button"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Submitting..."
                                    : "Submit Review"}
                            </button>

                        </form>

                    ) : (

                        <p>
                            <Link to="/login">
                                Sign in
                            </Link>{" "}
                            to write a review.
                        </p>

                    )}

                </div>

            </section>

            {related.length > 0 && (

                <section className="related-section">

                    <h2>You May Also Like</h2>

                    <div className="product-grid">

                        {related.map(item => (

                            <ProductCard
                                key={item._id}
                                product={item}
                            />

                        ))}

                    </div>

                </section>

            )}

        </main>
    );
}

export default ProductDetails;