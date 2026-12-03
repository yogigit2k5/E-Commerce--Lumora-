import { Link, NavLink, Outlet, useNavigate }
    from "react-router-dom";

import {
    LayoutDashboard,
    Package,
    Layers,
    ShoppingBag,
    Users,
    Star,
    ArrowLeft,
    LogOut,
    ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/auth";

import "../admin.css";

const links = [
    ["Dashboard", "/admin", LayoutDashboard],
    ["Products", "/admin/products", Package],
    ["Categories", "/admin/categories", Layers],
    ["Orders", "/admin/orders", ShoppingBag],
    ["Customers", "/admin/customers", Users],
    ["Reviews", "/admin/reviews", Star]
];

function AdminLayout() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">

                <Link to="/admin" className="logo">
                    LUMORA<span>.</span>
                </Link>

                <p className="admin-sidebar-label">
                    ADMIN PORTAL
                </p>

                <nav className="admin-nav">

                    {links.map(([label, path, Icon]) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={path === "/admin"}
                        >
                            <Icon size={19} />
                            {label}
                        </NavLink>
                    ))}

                </nav>

                <div className="admin-sidebar-bottom">

                    <Link to="/">
                        <ArrowLeft size={18} />
                        Back to Store
                    </Link>

                    <button onClick={handleLogout}>
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>

            </aside>

            <div className="admin-main">

                <header className="admin-topbar">

                    <strong>Store Management</strong>

                    <div>
                        <ShieldCheck size={20} />
                        {user.name}
                    </div>

                </header>

                <div className="admin-content">
                    <Outlet />
                </div>

            </div>

        </div>
    );
}

export default AdminLayout;