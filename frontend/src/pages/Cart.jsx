import { Link } from "react-router-dom";

import {
    ShoppingBag,
    Trash2,
    Minus,
    Plus,
    ArrowRight,
    ArrowLeft,
    Truck
} from "lucide-react";

import { useShop } from "../context/shop";

import {
    getProductImage
} from "../services/productImages";

function Cart() {

    const {
        cart,
        loading,
        busy,
        error,
        retryLoad,
        changeQuantity,
        removeProduct,
        emptyShoppingCart
    } = useShop();

    const money = value =>
        `₹${value.toLocaleString("en-IN")}`;

    if (loading) {

        return (
            <main className="empty-state">
                Loading your shopping bag...
            </main>
        );
    }

    if (error && cart.items.length === 0) {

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

    if (cart.items.length === 0) {

        return (
            <main className="empty-state shopping-empty">

                <ShoppingBag size={65} strokeWidth={1.2} />

                <h1>Your bag is empty.</h1>

                <p>
                    Discover something beautiful to add.
                </p>

                <Link
                    to="/shop"
                    className="primary-button"
                >
                    Start Shopping
                    <ArrowRight size={18} />
                </Link>

            </main>
        );
    }

    const invalidStock = cart.items.some(
        item => item.quantity > item.product.stock
    );

    return (

        <main className="shopping-page">

            <div className="shopping-heading">

                <span className="section-label">
                    YOUR BEAUTY ESSENTIALS
                </span>

                <h1>Shopping Bag</h1>

                <p>{cart.count} items in your bag</p>

            </div>

            <div className="cart-layout">

                <section className="cart-items">

                    <div className="cart-items-heading">

                        <h2>Your Products</h2>

                        <button
                            className="danger-text"
                            disabled={busy}
                            onClick={() => {

                                if (window.confirm(
                                    "Remove all products from your cart?"
                                )) {
                                    emptyShoppingCart();
                                }

                            }}
                        >
                            Clear Bag
                        </button>

                    </div>

                    {cart.items.map(item => {

                        const product = item.product;

                        return (

                            <article
                                key={product._id}
                                className="cart-item"
                            >

                                <Link
                                    to={`/product/${product._id}`}
                                    className="cart-image"
                                >

                                    <img
                                        src={getProductImage(product)}
                                        alt={product.name}
                                        onError={e => {
                                            e.currentTarget.style.display =
                                                "none";
                                        }}
                                    />

                                </Link>

                                <div className="cart-item-info">

                                    <span className="product-category">
                                        {product.category?.name}
                                    </span>

                                    <Link
                                        to={`/product/${product._id}`}
                                    >
                                        <h3>{product.name}</h3>
                                    </Link>

                                    <p>{money(product.price)} each</p>

                                    {item.quantity > product.stock && (

                                        <p className="out-of-stock">
                                            Only {product.stock} units available
                                        </p>

                                    )}

                                    <div className="quantity-control">

                                        <button
                                            aria-label="Decrease quantity"
                                            disabled={
                                                busy ||
                                                item.quantity <= 1
                                            }
                                            onClick={() =>
                                                changeQuantity(
                                                    product._id,
                                                    item.quantity - 1
                                                )}
                                        >
                                            <Minus size={16} />
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            aria-label="Increase quantity"
                                            disabled={
                                                busy ||
                                                item.quantity >= product.stock
                                            }
                                            onClick={() =>
                                                changeQuantity(
                                                    product._id,
                                                    item.quantity + 1
                                                )}
                                        >
                                            <Plus size={16} />
                                        </button>

                                    </div>

                                </div>

                                <div className="cart-item-end">

                                    <strong>
                                        {money(
                                            product.price * item.quantity
                                        )}
                                    </strong>

                                    <button
                                        className="remove-button"
                                        aria-label={`Remove ${product.name}`}
                                        disabled={busy}
                                        onClick={() =>
                                            removeProduct(product._id)}
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                </div>

                            </article>
                        );

                    })}

                    <Link to="/shop" className="details-back">

                        <ArrowLeft size={18} />

                        Continue Shopping

                    </Link>

                </section>

                <aside className="order-summary">

                    <h2>Order Summary</h2>

                    <div className="summary-row">
                        <span>Subtotal</span>
                        <strong>{money(cart.subtotal)}</strong>
                    </div>

                    <div className="summary-row">

                        <span>Shipping</span>

                        <strong>
                            {cart.shipping === 0
                                ? "FREE"
                                : money(cart.shipping)}
                        </strong>

                    </div>

                    <div className="shipping-message">

                        <Truck size={19} />

                        {cart.subtotal >= 999
                            ? "You unlocked free shipping!"
                            : `Add ${money(999 - cart.subtotal)} more for free shipping.`}

                    </div>

                    <div className="summary-row summary-total">

                        <strong>Total Amount</strong>

                        <strong>{money(cart.total)}</strong>

                    </div>

                    {invalidStock && (

                        <p className="auth-error">
                            Please remove or adjust unavailable products.
                        </p>

                    )}

                    <button
                        className="primary-button checkout-button"
                        disabled
                        title="Checkout will be available in Phase 7"
                    >

                        Proceed to Checkout

                        <ArrowRight size={18} />

                    </button>

                    <small className="checkout-note">
                        Checkout will be enabled in the next phase.
                    </small>

                </aside>

            </div>

        </main>
    );
}

export default Cart;