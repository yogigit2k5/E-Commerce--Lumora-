import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    MapPin,
    CreditCard,
    Banknote,
    ShieldCheck,
    ArrowLeft,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../context/auth";
import { useShop } from "../context/shop";

import {
    placeOrder,
    verifyPayment,
    getPaymentConfig
} from "../services/api";

const loadRazorpay = () => {

    return new Promise((resolve, reject) => {

        if (window.Razorpay) {
            return resolve();
        }

        const script = document.createElement("script");

        script.src =
            "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = resolve;

        script.onerror = () =>
            reject(new Error("Unable to load payment gateway"));

        document.body.appendChild(script);
    });
};

function Checkout() {

    const { user } = useAuth();

    const {
        cart,
        loading,
        error: cartError,
        retryLoad
    } = useShop();

    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: user.name || "",
        phone: user.phone || "",
        street: user.address?.street || "",
        city: user.address?.city || "",
        state: user.address?.state || "",
        pincode: user.address?.pincode || "",
        country: "India"
    });

    const [paymentMethod, setPaymentMethod] =
        useState("COD");

    const [onlineEnabled, setOnlineEnabled] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    const checkoutKey = useRef(null);

    useEffect(() => {

        let active = true;

        getPaymentConfig()
            .then(data => {
                if (active) {
                    setOnlineEnabled(data.razorpayEnabled);
                }
            })
            .catch(() => {
                if (active) setOnlineEnabled(false);
            });

        return () => {
            active = false;
        };

    }, []);

    const handleChange = (event) => {

        checkoutKey.current = null;

        setForm(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const finishOrder = (id) => {

        navigate(`/order-success/${id}`, {
            replace: true
        });

        retryLoad();
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (submitting) return;

        setError("");
        setSubmitting(true);

        let paymentWindowOpened = false;

        try {

            if (!checkoutKey.current) {
                checkoutKey.current = crypto.randomUUID();
            }

            if (paymentMethod === "Razorpay") {
                await loadRazorpay();
            }

            const data = await placeOrder({
                shippingAddress: form,
                paymentMethod,
                checkoutKey: checkoutKey.current
            });

            const order = data.order;

            if (
                order.orderStatus === "Confirmed" ||
                order.paymentStatus === "Paid"
            ) {

                finishOrder(order._id);
                return;
            }

            if (paymentMethod === "COD") {
                throw new Error("Order was not confirmed");
            }

            const options = {

                key: data.key,

                amount: Math.round(
                    order.totalAmount * 100
                ),

                currency: "INR",

                name: "LUMORA",

                description: "Beauty and skincare order",

                order_id: order.razorpayOrderId,

                prefill: {
                    name: form.fullName,
                    email: user.email,
                    contact: form.phone
                },

                theme: {
                    color: "#8957c7"
                },

                handler: async (response) => {

                    try {

                        await verifyPayment({
                            orderId: order._id,
                            ...response
                        });

                        finishOrder(order._id);

                    } catch (err) {

                        setError(
                            err.response?.data?.message ||
                            "Payment verification failed. Check My Orders before paying again."
                        );

                    } finally {

                        setSubmitting(false);
                    }
                },

                modal: {

                    ondismiss: () => {

                        setSubmitting(false);

                        setError(
                            "Payment window closed. Your order is pending."
                        );
                    }
                }
            };

            const payment = new window.Razorpay(options);

            payment.on("payment.failed", () => {

                setError(
                    "Payment failed. You may retry or close the payment window."
                );
            });

            payment.open();

            paymentWindowOpened = true;

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to place order"
            );

        } finally {

            if (!paymentWindowOpened) {
                setSubmitting(false);
            }
        }
    };

    if (loading) {

        return (
            <main className="empty-state">
                Loading checkout...
            </main>
        );
    }

    if (cartError && cart.items.length === 0) {

        return (
            <main className="empty-state">

                <h2>{cartError}</h2>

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
            <main className="empty-state">

                <h2>Your bag is empty</h2>

                <Link
                    to="/shop"
                    className="primary-button"
                >
                    Continue Shopping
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
                    ONE STEP CLOSER TO YOUR GLOW
                </span>

                <h1>Checkout</h1>

                <p>Complete your delivery and payment details.</p>

            </div>

            <Link to="/cart" className="details-back">
                <ArrowLeft size={18} />
                Back to Shopping Bag
            </Link>

            {error && (
                <div className="auth-error" role="alert">
                    {error}
                </div>
            )}

            <form
                className="checkout-layout"
                onSubmit={handleSubmit}
            >

                <div>

                    <section className="checkout-card">

                        <h2>
                            <MapPin size={22} />
                            Delivery Address
                        </h2>

                        <div className="profile-fields">

                            {[
                                ["fullName", "Full Name"],
                                ["phone", "Phone Number"],
                                ["street", "House Number / Street"],
                                ["city", "City"],
                                ["state", "State"],
                                ["pincode", "Pincode"]
                            ].map(([name, label]) => (

                                <div
                                    className="form-group"
                                    key={name}
                                >

                                    <label htmlFor={`checkout-${name}`}>
                                        {label}
                                    </label>

                                    <input
                                        id={`checkout-${name}`}
                                        name={name}
                                        value={form[name]}
                                        onChange={handleChange}
                                        disabled={submitting}
                                        maxLength={
                                            name === "phone"
                                                ? 10
                                                : name === "pincode"
                                                    ? 6
                                                    : 200
                                        }
                                        pattern={
                                            name === "phone"
                                                ? "[0-9]{10}"
                                                : name === "pincode"
                                                    ? "[0-9]{6}"
                                                    : undefined
                                        }
                                        required
                                    />

                                </div>

                            ))}

                            <div className="form-group">

                                <label htmlFor="checkout-country">
                                    Country
                                </label>

                                <input
                                    id="checkout-country"
                                    value="India"
                                    disabled
                                />

                            </div>

                        </div>

                    </section>

                    <section className="checkout-card">

                        <h2>
                            <CreditCard size={22} />
                            Payment Method
                        </h2>

                        <label className={
                            paymentMethod === "COD"
                                ? "payment-option selected"
                                : "payment-option"
                        }>

                            <input
                                type="radio"
                                name="paymentMethod"
                                checked={paymentMethod === "COD"}
                                disabled={submitting}
                                onChange={() => {
                                    checkoutKey.current = null;
                                    setPaymentMethod("COD");
                                }}
                            />

                            <Banknote size={25} />

                            <div>
                                <strong>Cash on Delivery</strong>
                                <p>Pay when your order arrives.</p>
                            </div>

                        </label>

                        <label className={
                            paymentMethod === "Razorpay"
                                ? "payment-option selected"
                                : "payment-option"
                        }>

                            <input
                                type="radio"
                                name="paymentMethod"
                                disabled={!onlineEnabled || submitting}
                                checked={paymentMethod === "Razorpay"}
                                onChange={() => {
                                    checkoutKey.current = null;
                                    setPaymentMethod("Razorpay");
                                }}
                            />

                            <CreditCard size={25} />

                            <div>

                                <strong>Online Payment — Test Mode</strong>

                                <p>
                                    {onlineEnabled
                                        ? "Pay using Razorpay test payments."
                                        : "Razorpay test keys not configured."}
                                </p>

                            </div>

                        </label>

                    </section>

                </div>

                <aside className="order-summary">

                    <h2>Your Order</h2>

                    {cart.items.map(item => (

                        <div
                            className="checkout-product"
                            key={item.product._id}
                        >

                            <span>
                                {item.product.name}
                                <small> × {item.quantity}</small>
                            </span>

                            <strong>
                                ₹{item.product.price * item.quantity}
                            </strong>

                        </div>

                    ))}

                    <div className="summary-row">

                        <span>Subtotal</span>

                        <strong>₹{cart.subtotal}</strong>

                    </div>

                    <div className="summary-row">

                        <span>Shipping</span>

                        <strong>
                            {cart.shipping === 0
                                ? "FREE"
                                : `₹${cart.shipping}`}
                        </strong>

                    </div>

                    <div className="summary-row summary-total">

                        <strong>Total Amount</strong>

                        <strong>₹{cart.total}</strong>

                    </div>

                    {invalidStock && (
                        <p className="auth-error">
                            Please adjust unavailable items in your cart.
                        </p>
                    )}

                    <button
                        className="primary-button checkout-button"
                        disabled={submitting || invalidStock}
                    >

                        {submitting
                            ? "Processing..."
                            : paymentMethod === "COD"
                                ? "Place Order"
                                : `Pay ₹${cart.total}`}

                        <ArrowRight size={18} />

                    </button>

                    <p className="secure-payment-note">

                        <ShieldCheck size={16} />

                        {paymentMethod === "COD"
                            ? "Cash on Delivery"
                            : "Secure test-mode payment"}

                    </p>

                </aside>

            </form>

        </main>
    );
}

export default Checkout;