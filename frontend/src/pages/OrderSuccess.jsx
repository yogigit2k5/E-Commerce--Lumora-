import { useEffect, useState } from "react";

import {
    Link,
    useParams
} from "react-router-dom";

import {
    CheckCircle,
    Clock,
    Package,
    ArrowRight
} from "lucide-react";

import { getOrderById } from "../services/api";

function OrderSuccess() {

    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        let active = true;

        getOrderById(id)

            .then(data => {

                if (active) {
                    setOrder(data.order);
                }
            })

            .catch(err => {

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load order"
                    );
                }
            })

            .finally(() => {

                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [id]);

    if (loading) {
        return (
            <main className="empty-state">
                Loading order details...
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="empty-state">

                <h2>{error || "Order not found"}</h2>

                <Link to="/orders" className="primary-button">
                    My Orders
                </Link>

            </main>
        );
    }

    const confirmed = [
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered"
    ].includes(order.orderStatus);

    const cancelled = order.orderStatus === "Cancelled";

    return (

        <main className="confirmation-page">

            <section className="confirmation-card">

                <div className={
                    confirmed
                        ? "confirmation-icon"
                        : "confirmation-icon pending"
                }>

                    {confirmed
                        ? <CheckCircle size={55} />
                        : <Clock size={55} />}

                </div>

                <span className="section-label">
                    THANK YOU FOR SHOPPING WITH LUMORA
                </span>

                <h1>
                    {cancelled
                        ? "Order Cancelled"
                        : confirmed
                            ? "Order Confirmed!"
                            : "Order Pending"}
                </h1>

                <p className="confirmation-message">
                    {cancelled
                        ? "This order has been cancelled."
                        : confirmed
                            ? "Your beauty essentials will be prepared for delivery."
                            : "Your order is awaiting payment or confirmation."}
                </p>

                <div className="confirmation-details">

                    <div className="summary-row">

                        <span>Order ID</span>

                        <strong>
                            #{order._id.slice(-8).toUpperCase()}
                        </strong>

                    </div>

                    <div className="summary-row">

                        <span>Payment Method</span>

                        <strong>{order.paymentMethod}</strong>

                    </div>

                    <div className="summary-row">

                        <span>Payment Status</span>

                        <strong>{order.paymentStatus}</strong>

                    </div>

                    <div className="summary-row">

                        <span>Order Status</span>

                        <strong>{order.orderStatus}</strong>

                    </div>

                    <div className="summary-row summary-total">

                        <strong>Total Amount</strong>

                        <strong>₹{order.totalAmount}</strong>

                    </div>

                </div>

                <div className="confirmation-address">

                    <h3>
                        <Package size={20} />
                        Delivery Address
                    </h3>

                    <p>{order.shippingAddress.fullName}</p>

                    <p>{order.shippingAddress.street}</p>

                    <p>
                        {order.shippingAddress.city},{" "}
                        {order.shippingAddress.state} -{" "}
                        {order.shippingAddress.pincode}
                    </p>

                    <p>{order.shippingAddress.phone}</p>

                </div>

                <div className="confirmation-actions">

                    <Link
                        to="/orders"
                        className="primary-button"
                    >
                        View My Orders
                        <ArrowRight size={18} />
                    </Link>

                    <Link
                        to="/shop"
                        className="back-link"
                    >
                        Continue Shopping
                    </Link>

                </div>

            </section>

        </main>
    );
}

export default OrderSuccess;