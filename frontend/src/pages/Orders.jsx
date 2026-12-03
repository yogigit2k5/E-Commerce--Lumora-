import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Package,
    Truck,
    CheckCircle,
    ArrowRight
} from "lucide-react";

import { getMyOrders } from "../services/api";

const stages = [
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered"
];

function Orders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {

        let active = true;

        const loadOrders = async () => {

            setLoading(true);
            setError("");

            try {

                const data = await getMyOrders();

                if (active) {
                    setOrders(data.orders);
                }

            } catch {

                if (active) {
                    setError("Unable to load your orders");
                }

            } finally {

                if (active) setLoading(false);
            }
        };

        loadOrders();

        return () => {
            active = false;
        };

    }, [retry]);

    return (

        <main className="shopping-page">

            <div className="shopping-heading">

                <span className="section-label">
                    YOUR LUMORA JOURNEY
                </span>

                <h1>My Orders</h1>

                <p>View your purchases and track their progress.</p>

            </div>

            {loading ? (

                <div className="empty-state">
                    Loading your orders...
                </div>

            ) : error ? (

                <div className="empty-state">

                    <p>{error}</p>

                    <button
                        className="primary-button"
                        onClick={() => setRetry(r => r + 1)}
                    >
                        Try Again
                    </button>

                </div>

            ) : orders.length === 0 ? (

                <div className="empty-state shopping-empty">

                    <Package size={65} strokeWidth={1.2} />

                    <h2>No orders yet.</h2>

                    <Link to="/shop" className="primary-button">
                        Start Shopping
                    </Link>

                </div>

            ) : (

                <div className="order-list">

                    {orders.map(order => {

                        const stage = stages.indexOf(
                            order.orderStatus
                        );

                        return (

                            <article
                                className="history-card"
                                key={order._id}
                            >

                                <div className="history-header">

                                    <div>

                                        <span className="section-label">
                                            ORDER
                                        </span>

                                        <h3>
                                            #{order._id.slice(-8).toUpperCase()}
                                        </h3>

                                        <small>
                                            {new Date(
                                                order.createdAt
                                            ).toLocaleDateString("en-IN")}
                                        </small>

                                    </div>

                                    <div>

                                        <span className="order-status">
                                            {order.orderStatus}
                                        </span>

                                        <p>
                                            Payment: {order.paymentStatus}
                                        </p>

                                    </div>

                                </div>

                                {order.items.map(item => (

                                    <div
                                        className="history-product"
                                        key={item._id}
                                    >

                                        <div>

                                            <strong>{item.name}</strong>

                                            <p>
                                                Quantity: {item.quantity}
                                            </p>

                                        </div>

                                        <strong>
                                            ₹{item.price * item.quantity}
                                        </strong>

                                    </div>

                                ))}

                                {stage >= 0 && (

                                    <div className="tracking-steps">

                                        {stages.map((name, index) => (

                                            <div
                                                key={name}
                                                className={
                                                    index <= stage
                                                        ? "tracking-step complete"
                                                        : "tracking-step"
                                                }
                                            >

                                                {index === 3
                                                    ? <CheckCircle size={22} />
                                                    : index === 2
                                                        ? <Truck size={22} />
                                                        : <Package size={22} />}

                                                <span>{name}</span>

                                            </div>

                                        ))}

                                    </div>

                                )}

                                <div className="history-footer">

                                    <div>

                                        <small>
                                            {order.paymentMethod}
                                        </small>

                                        <h3>
                                            ₹{order.totalAmount}
                                        </h3>

                                    </div>

                                    <Link
                                        to={`/order-success/${order._id}`}
                                        className="details-back"
                                    >

                                        View Details

                                        <ArrowRight size={17} />

                                    </Link>

                                </div>

                            </article>
                        );
                    })}

                </div>

            )}

        </main>
    );
}

export default Orders;