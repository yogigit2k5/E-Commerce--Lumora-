import { useEffect, useState } from "react";

import {
    getAdminOrders,
    updateOrder
} from "../../services/adminApi";

const nextStatus = {
    Confirmed: "Processing",
    Processing: "Shipped",
    Shipped: "Delivered"
};

function AdminOrders() {

    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        let active = true;

        getAdminOrders()
            .then(data => {
                if (active) setOrders(data.orders);
            })
            .catch(() => {
                if (active) {
                    setError("Unable to load orders");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [reload]);

    const changeStatus = async order => {

        const status = nextStatus[order.orderStatus];

        if (!status) return;

        if (!window.confirm(
            `Mark this order as ${status}?`
        )) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {

            const result = await updateOrder(order._id, status);

            setMessage(result.message);
            setReload(r => r + 1);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to update order"
            );

        } finally {
            setBusy(false);
        }
    };

    const filtered = orders.filter(order => {

        const matchesStatus =
            !filter || order.orderStatus === filter;

        const matchesSearch =
            `${order._id} ${order.user?.name || ""}
            ${order.user?.email || ""}`
                .toLowerCase()
                .includes(search.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    return (
        <>
            <div className="admin-heading">
                <h1>Orders</h1>
                <p>Manage purchases and delivery progress.</p>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {message && <div className="auth-success">{message}</div>}

            <div className="admin-toolbar">

                <input
                    className="admin-search"
                    placeholder="Search customer or order ID"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >

                    {[
                        "",
                        "Pending",
                        "Confirmed",
                        "Processing",
                        "Shipped",
                        "Delivered",
                        "Cancelled"
                    ].map(status => (

                        <option key={status} value={status}>
                            {status || "All Orders"}
                        </option>

                    ))}

                </select>

            </div>

            {loading && <p>Loading orders...</p>}

            {!loading && filtered.length === 0 && (
                <div className="empty-state">
                    No orders found.
                </div>
            )}

            {filtered.map(order => (

                <section
                    key={order._id}
                    className="admin-panel admin-order-card"
                >

                    <div className="admin-heading-row">

                        <div>

                            <h2>
                                Order #{order._id.slice(-8).toUpperCase()}
                            </h2>

                            <p>
                                {new Date(order.createdAt)
                                    .toLocaleString("en-IN")}
                            </p>

                        </div>

                        <span className="order-status">
                            {order.orderStatus}
                        </span>

                    </div>

                    <div className="admin-order-info">

                        <div>

                            <h3>Customer</h3>

                            <p>{order.user?.name}</p>
                            <p>{order.user?.email}</p>

                            <h3>Delivery Address</h3>

                            <p>{order.shippingAddress.fullName}</p>
                            <p>{order.shippingAddress.street}</p>

                            <p>
                                {order.shippingAddress.city},{" "}
                                {order.shippingAddress.state} -{" "}
                                {order.shippingAddress.pincode}
                            </p>

                            <p>{order.shippingAddress.phone}</p>

                        </div>

                        <div>

                            <h3>Payment Information</h3>

                            <p>Method: {order.paymentMethod}</p>
                            <p>Status: {order.paymentStatus}</p>

                            <h3>Total: ₹{order.totalAmount}</h3>

                        </div>

                    </div>

                    <div className="admin-table-wrap">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>

                            <tbody>

                                {order.items.map(item => (

                                    <tr key={item._id}>
                                        <td>{item.name}</td>
                                        <td>{item.quantity}</td>
                                        <td>
                                            ₹{item.price * item.quantity}
                                        </td>
                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {nextStatus[order.orderStatus] && (

                        <button
                            className="primary-button"
                            disabled={busy}
                            onClick={() => changeStatus(order)}
                        >
                            Mark as {nextStatus[order.orderStatus]}
                        </button>

                    )}

                    {order.orderStatus === "Pending" && (

                        <p className="admin-count">
                            Awaiting payment or confirmation.
                        </p>

                    )}

                </section>

            ))}

        </>
    );
}

export default AdminOrders;