import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    Sparkles
} from "lucide-react";

import { useAuth } from "../context/auth";

function Login() {

    const { login, user, loading } = useAuth();

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (loading) {
        return <div className="empty-state">Loading...</div>;
    }

    if (user) {

    return (
        <Navigate
            to={user.role === "admin"
                ? "/admin"
                : "/profile"}
            replace
        />
    );
}

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSubmitting(true);

        try {

           const data = await login({ email, password });

navigate(
    data.user.role === "admin"
        ? "/admin"
        : "/profile",
    { replace: true }
);

        } catch (err) {

            setError(
                err.response?.data?.message
                || "Unable to connect to the server"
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
                    YOUR BEAUTY JOURNEY
                </span>

                <h1>Welcome back.</h1>

                <p className="auth-subtitle">
                    Sign in to your LUMORA account.
                </p>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label htmlFor="login-email">
                            Email address
                        </label>

                        <div className="input-wrapper">

                            <Mail size={19} />

                            <input
                                id="login-email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                autoComplete="email"
                                onChange={e =>
                                    setEmail(e.target.value)}
                                required
                            />

                        </div>

                    </div>

                    <div className="form-group">

                        <label htmlFor="login-password">
                            Password
                        </label>

                        <div className="input-wrapper">

                            <LockKeyhole size={19} />

                            <input
                                id="login-password"
                                type={showPassword
                                    ? "text"
                                    : "password"}
                                placeholder="Enter your password"
                                value={password}
                                autoComplete="current-password"
                                onChange={e =>
                                    setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="icon-button"
                                aria-label={showPassword
                                    ? "Hide password"
                                    : "Show password"}
                                onClick={() =>
                                    setShowPassword(!showPassword)}
                            >

                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />}

                            </button>

                        </div>

                    </div>

                    <button
                        className="primary-button auth-submit"
                        disabled={submitting}
                    >

                        {submitting
                            ? "Signing in..."
                            : "Sign In"}

                    </button>

                </form>

                <p className="auth-switch">

                    New to LUMORA?

                    <Link to="/register">
                        Create an account
                    </Link>

                </p>

                <Link to="/" className="back-link">
                    ← Back to shopping
                </Link>

            </div>

        </main>
    );
}

export default Login;