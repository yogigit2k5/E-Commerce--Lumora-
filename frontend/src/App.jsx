import { useEffect } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    useNavigate,
    useLocation,
    useParams
} from "react-router-dom";

import { X } from "lucide-react";

import AuthProvider from "./context/AuthContext";
import ShopProvider from "./context/ShopContext";

import { useShop } from "./context/shop";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderSuccess from "./pages/OrderSuccess";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminReviews from "./pages/admin/AdminReviews";

import "./App.css";

function ProductPage() {

    const { id } = useParams();

    return <ProductDetails key={id} />;
}

function ConfirmationPage() {

    const { id } = useParams();

    return <OrderSuccess key={id} />;
}

function ShoppingNotification() {

    const {
        notice,
        error,
        dismissMessages
    } = useShop();

    useEffect(() => {

        if (!notice) return;

        const timer = setTimeout(
            dismissMessages,
            3000
        );

        return () => clearTimeout(timer);

    }, [notice, dismissMessages]);

    if (!notice && !error) return null;

    return (
        <div
            className={error
                ? "shopping-toast toast-error"
                : "shopping-toast"}
            role={error ? "alert" : "status"}
        >

            <span>{error || notice}</span>

            <button
                aria-label="Dismiss notification"
                onClick={dismissMessages}
            >
                <X size={18} />
            </button>

        </div>
    );
}

function AppContent() {

    const navigate = useNavigate();
    const location = useLocation();

    const isAdminPage =
        location.pathname === "/admin" ||
        location.pathname.startsWith("/admin/");

    useEffect(() => {

        if (location.hash) {

            document
                .getElementById(location.hash.slice(1))
                ?.scrollIntoView({
                    behavior: "smooth"
                });

        } else {

            window.scrollTo(0, 0);
        }

    }, [location.pathname, location.hash]);

    const handleSearch = value => {

        navigate(
            value
                ? `/shop?search=${encodeURIComponent(value)}`
                : "/shop"
        );
    };

    return (
        <>

            {!isAdminPage && (
                <Navbar onSearch={handleSearch} />
            )}

            {!isAdminPage && <ShoppingNotification />}

            <Routes>

                <Route
                    path="/"
                    element={<Home search="" />}
                />

                <Route
                    path="/shop"
                    element={<Shop />}
                />

                <Route
                    path="/product/:id"
                    element={<ProductPage />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/wishlist"
                    element={
                        <ProtectedRoute>
                            <Wishlist />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute>
                            <Checkout />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/orders"
                    element={
                        <ProtectedRoute>
                            <Orders />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/order-success/:id"
                    element={
                        <ProtectedRoute>
                            <ConfirmationPage />
                        </ProtectedRoute>
                    }
                />

                {/* ADMIN ROUTES */}

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute admin>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        index
                        element={<AdminDashboard />}
                    />

                    <Route
                        path="products"
                        element={<AdminProducts />}
                    />

                    <Route
                        path="categories"
                        element={<AdminCategories />}
                    />

                    <Route
                        path="orders"
                        element={<AdminOrders />}
                    />

                    <Route
                        path="customers"
                        element={<AdminCustomers />}
                    />

                    <Route
                        path="reviews"
                        element={<AdminReviews />}
                    />

                </Route>

                <Route
                    path="*"
                    element={

                        <main className="empty-state">

                            <h1>404</h1>

                            <p>Page not found</p>

                            <Link
                                to="/"
                                className="primary-button"
                            >
                                Back to Home
                            </Link>

                        </main>
                    }
                />

            </Routes>

            {!isAdminPage && <Footer />}

        </>
    );
}

function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <ShopProvider>

                    <AppContent />

                </ShopProvider>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;