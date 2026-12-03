import { Link } from "react-router-dom";

import {
    Heart,
    ShoppingBag,
    ArrowRight
} from "lucide-react";

import ProductCard from "../components/ProductCard";

import { useShop } from "../context/shop";

function Wishlist() {

    const {
        wishlist,
        loading,
        busy,
        error,
        retryLoad,
        moveToCart
    } = useShop();

    if (loading) {

        return (
            <main className="empty-state">
                Loading your favourites...
            </main>
        );
    }

    if (error && wishlist.length === 0) {

        return (

            <main className="empty-state">

                <h2>{error}</h2>

                <button
                    className="primary-button"
                    onClick={retryLoad}
                >
                    Try Again
                </button>

            </main>
        );
    }

    if (wishlist.length === 0) {

        return (

            <main className="empty-state shopping-empty">

                <Heart size={65} strokeWidth={1.2} />

                <h1>Save what you love.</h1>

                <p>
                    Your favourite products will appear here.
                </p>

                <Link
                    to="/shop"
                    className="primary-button"
                >
                    Explore Products
                    <ArrowRight size={18} />
                </Link>

            </main>
        );
    }

    return (

        <main className="shopping-page">

            <div className="shopping-heading">

                <span className="section-label">
                    YOUR PERSONAL COLLECTION
                </span>

                <h1>My Wishlist</h1>

                <p>{wishlist.length} saved products</p>

            </div>

            <div className="product-grid">

                {wishlist.map(product => (

                    <div
                        key={product._id}
                        className="wishlist-item"
                    >

                        <ProductCard product={product} />

                        <button
                            className="primary-button move-to-cart"
                            disabled={
                                busy ||
                                product.stock === 0
                            }
                            onClick={() =>
                                moveToCart(product._id)}
                        >

                            <ShoppingBag size={17} />

                            {product.stock > 0
                                ? "Move to Bag"
                                : "Out of Stock"}

                        </button>

                    </div>

                ))}

            </div>

        </main>
    );
}

export default Wishlist;