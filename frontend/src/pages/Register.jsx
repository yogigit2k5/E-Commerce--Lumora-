import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    UserRound,
    Mail,
    LockKeyhole,
    Sparkles
} from "lucide-react";

import { useAuth } from "../context/auth";

function Register() {

    const { register, user, loading } = useAuth();

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (loading) {
        return <div className="empty-state">Loading...</div>;
    }

    if (user) {
        return <Navigate to="/profile" replace />;
    }

    const handleChange = (event) => {

        setForm(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        if (form.password.length < 8) {

            return setError(
                "Password must have at least 8 characters"
            );
        }

        if (form.password !== form.confirmPassword) {

            return setError(
                "Passwords do not match"
            );
        }

        setSubmitting(true);

        try {

            await register({
                name: form.name,
                email: form.email,
                password: form.password
            });

            navigate("/profile", { replace: true });

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to create account"
            );

        } finally {

            setSubmitting(false);
        }
    };

    return (

        <main className="auth-page">

            <div className="auth-card">

                <div className="auth-symbol">
                    <Sparkles size={28} />
                </div>

                <span className="section-label">
                    JOIN THE GLOW CLUB
                </span>

                <h1>Hello, beautiful.</h1>

                <p className="auth-subtitle">
                    Create your personal LUMORA account.
                </p>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label htmlFor="register-name">
                            Full name
                        </label>

                        <div className="input-wrapper">

                            <UserRound size={19} />

                            <input
                                id="register-name"
                                name="name"
                                placeholder="Enter your name"
                                value={form.name}
                                autoComplete="name"
                                onChange={handleChange}
                                required
                            />

                        </div>

                    </div>

                    <div className="form-group">

                        <label htmlFor="register-email">
                            Email address
                        </label>

                        <div className="input-wrapper">

                            <Mail size={19} />

                            <input
                                id="register-email"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />

                        </div>

                    </div>

                    <div className="form-group">

                        <label htmlFor="register-password">
                            Password
                        </label>

                        <div className="input-wrapper">

                            <LockKeyhole size={19} />

                            <input
                                id="register-password"
                                name="password"
                                type="password"
                                placeholder="Minimum 8 characters"
                                autoComplete="new-password"
                                value={form.password}
                                onChange={handleChange}
                                minLength={8}
                                required
                            />

                        </div>

                    </div>

                    <div className="form-group">

                        <label htmlFor="confirm-password">
                            Confirm password
                        </label>

                        <div className="input-wrapper">

                            <LockKeyhole size={19} />

                            <input
                                id="confirm-password"
                                name="confirmPassword"
                                type="password"
                                placeholder="Repeat your password"
                                autoComplete="new-password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                required
                            />

                        </div>

                    </div>

                    <button
                        className="primary-button auth-submit"
                        disabled={submitting}
                    >

                        {submitting
                            ? "Creating account..."
                            : "Create Account"}

                    </button>

                </form>

                <p className="auth-switch">

                    Already have an account?

                    <Link to="/login">
                        Sign In
                    </Link>

                </p>

                <Link to="/" className="back-link">
                    ← Back to shopping
                </Link>

            </div>

        </main>
    );
}

export default Register;