import { useState } from "react";

import {
    UserRound,
    LogOut,
    ShieldCheck,
    MapPin
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/auth";

function Profile() {

    const { user, logout, saveProfile } = useAuth();

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: user.name || "",
        phone: user.phone || "",
        street: user.address?.street || "",
        city: user.address?.city || "",
        state: user.address?.state || "",
        pincode: user.address?.pincode || ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (event) => {

        setForm(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const handleSave = async (event) => {

        event.preventDefault();

        setMessage("");
        setError("");
        setSaving(true);

        try {

            const data = await saveProfile({

                name: form.name,
                phone: form.phone,

                address: {
                    street: form.street,
                    city: form.city,
                    state: form.state,
                    pincode: form.pincode
                }
            });

            setMessage(data.message);

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to save profile"
            );

        } finally {

            setSaving(false);
        }
    };

    const handleLogout = () => {

        logout();

        navigate("/", { replace: true });
    };

    return (

        <main className="profile-page">

            <section className="profile-header">

                <div className="profile-avatar">
                    <UserRound size={40} />
                </div>

                <div>

                    <span className="section-label">
                        MY LUMORA
                    </span>

                    <h1>Welcome, {user.name}!</h1>

                    <p>{user.email}</p>

                    {user.role === "admin" && (

                        <span className="admin-label">
                            <ShieldCheck size={15} />
                            Administrator
                        </span>

                    )}

                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </section>
            {user.role === "admin" && (

    <div className="profile-order-link">

        <div>

            <h3>Administrator Dashboard</h3>

            <p>
                Manage products, orders, customers and inventory.
            </p>

        </div>

        <Link
            to="/admin"
            className="primary-button"
        >
            Open Dashboard
        </Link>

    </div>

)}
<div className="profile-order-link">

    <div>

        <h3>My Orders</h3>

        <p>View your purchases and delivery status.</p>

    </div>

    <Link
        to="/orders"
        className="primary-button"
    >
        View Orders
    </Link>

</div>
            <section className="profile-card">

                <h2>Personal Information</h2>

                <p>Manage your account and delivery address.</p>

                {message && (

                    <div className="auth-success" role="status">
                        {message}
                    </div>

                )}

                {error && (

                    <div className="auth-error" role="alert">
                        {error}
                    </div>

                )}

                <form onSubmit={handleSave}>

                    <div className="profile-fields">

                        <div className="form-group">

                            <label htmlFor="profile-name">
                                Full name
                            </label>

                            <input
                                id="profile-name"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="profile-email">
                                Email
                            </label>

                            <input
                                id="profile-email"
                                value={user.email}
                                disabled
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="profile-phone">
                                Phone number
                            </label>

                            <input
                                id="profile-phone"
                                name="phone"
                                type="tel"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="10-digit mobile number"
                                maxLength={10}
                            />

                        </div>

                    </div>

                    <h2 className="address-heading">
                        <MapPin size={22} />
                        Delivery Address
                    </h2>

                    <div className="profile-fields">

                        {[
                            ["street", "Street / House number"],
                            ["city", "City"],
                            ["state", "State"],
                            ["pincode", "Pincode"]
                        ].map(([name, label]) => (

                            <div
                                key={name}
                                className="form-group"
                            >

                                <label htmlFor={`profile-${name}`}>
                                    {label}
                                </label>

                                <input
                                    id={`profile-${name}`}
                                    name={name}
                                    value={form[name]}
                                    placeholder={label}
                                    onChange={handleChange}
                                />

                            </div>

                        ))}

                        <div className="form-group">

                            <label htmlFor="profile-country">
                                Country
                            </label>

                            <input
                                id="profile-country"
                                value="India"
                                disabled
                            />

                        </div>

                    </div>

                    <button
                        className="primary-button"
                        disabled={saving}
                    >

                        {saving
                            ? "Saving..."
                            : "Save Changes"}

                    </button>

                </form>

            </section>

            <Link to="/" className="back-link">
                ← Continue shopping
            </Link>

        </main>
    );
}

export default Profile;