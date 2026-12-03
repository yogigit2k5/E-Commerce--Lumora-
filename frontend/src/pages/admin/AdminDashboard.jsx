import { useEffect, useState } from "react";

import {
    Package,
    Users,
    ShoppingBag,
    IndianRupee
} from "lucide-react";

import { Link } from "react-router-dom";
import { getDashboard } from "../../services/adminApi";

function AdminDashboard() {

    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {

        let active = true;

        getDashboard()
            .then(result => {
                if (active) {
                    setData(result);
                    setError("");
                }
            })
            .catch(err => {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load dashboard"
                    );
                }
            });

        return () => {
            active = false;
        };

    }, [retry]);

    if (error) {
        return (
            <div className="empty-state">
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={() => setRetry(r => r + 1)}
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!data) {
        return <p>Loading dashboard...</p>;
    }

    const cards = [
        ["Total Products", data.totalProducts, Package],
        ["Customers", data.totalCustomers, Users],
        ["Total Orders", data.totalOrders, ShoppingBag],
        [
            "Paid Sales",
            `₹${data.totalRevenue.toLocaleString("en-IN")}`,
            IndianRupee
        ]
    ];

    return (
        <>
            <div className="admin-heading">
                <h1>Dashboard Overview</h1>
                <p>Monitor your LUMORA store.</p>
            </div>

            <div className="admin-stats">

                {cards.map(([label, value, Icon]) => (
                    <div className="admin-stat" key={label}>
                        <div className="stat-icon">
                            <Icon size={24} />
                        </div>
                        <p>{label}</p>
                        <h2>{value}</h2>
                    </div>
                ))}

            </div>

            <div className="admin-dashboard-grid">

                <section className="admin-panel">

                    <h2>Order Status Overview</h2>

                    {data.orderStatuses.length === 0 && (
                        <p>No orders yet.</p>
                    )}

                    {data.orderStatuses.map(item => (
                        <div
                            className="admin-chart-row"
                            key={item._id}
                        >
                            <div>
                                <span>{item._id}</span>
                                <strong>{item.count}</strong>
                            </div>

                            <div className="admin-chart-track">
                                <div
                                    style={{
                                        width: `${
                                            item.count /
                                            Math.max(data.totalOrders, 1)
                                            * 100
                                        }%`
                                    }}
                                />
                            </div>
                        </div>
                    ))}

                </section>

                <section className="admin-panel">

                    <h2>Inventory Alerts</h2>

                    {data.lowStockProducts.length === 0 && (
                        <p>All products have sufficient stock.</p>
                    )}

                    {data.lowStockProducts.map(product => (
                        <div
                            className="admin-stock-row"
                            key={product._id}
                        >
                            <span>{product.name}</span>

                            <strong className="out-of-stock">
                                {product.stock === 0
                                    ? "Out of stock"
                                    : `${product.stock} left`}
                            </strong>
                        </div>
                    ))}

                    <Link
                        to="/admin/products"
                        className="back-link"
                    >
                        Manage Inventory →
                    </Link>

                </section>

            </div>

            <section className="admin-panel">

                <h2>Recent Orders</h2>

                <div className="admin-table-wrap">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {data.recentOrders.map(order => (
                                <tr key={order._id}>
                                    <td>
                                        #{order._id.slice(-8)}
                                    </td>
                                    <td>
                                        {order.user?.name || "Customer"}
                                    </td>
                                    <td>₹{order.totalAmount}</td>
                                    <td>{order.orderStatus}</td>
                                </tr>
                            ))}

                        </tbody>

                    </table>

                    {data.recentOrders.length === 0 && (
                        <p>No orders to display.</p>
                    )}

                </div>

                <Link to="/admin/orders" className="back-link">
                    View All Orders →
                </Link>

            </section>
        </>
    );
}

export default AdminDashboard;