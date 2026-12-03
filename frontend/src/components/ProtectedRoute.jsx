import { Navigate } from "react-router-dom";
import { useAuth } from "../context/auth";

function ProtectedRoute({ children, admin = false }) {

    const { user, loading } = useAuth();

    if (loading) {

        return (
            <div className="empty-state">
                Checking your session...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (admin && user.role !== "admin") {

        return (
            <div className="empty-state">
                <h2>Access denied</h2>
                <p>Administrator permissions required.</p>
            </div>
        );
    }

    return children;
}

export default ProtectedRoute;