import axios from "axios";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
    timeout: 10000
});

// Automatically attach JWT to API requests

api.interceptors.request.use(config => {

    const token = sessionStorage.getItem("lumoraToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const getProducts = async (params = {}) => {

    const response = await api.get("/products", {
        params
    });

    return response.data;
};

export const getCategories = async () => {

    const response = await api.get("/categories");

    return response.data;
};

export const loginUser = async (credentials) => {

    const response = await api.post(
        "/auth/login",
        credentials
    );

    return response.data;
};

export const registerUser = async (credentials) => {

    const response = await api.post(
        "/auth/register",
        credentials
    );

    return response.data;
};

export const getCurrentUser = async () => {

    const response = await api.get("/auth/me");

    return response.data;
};

export const updateProfile = async (profile) => {

    const response = await api.put(
        "/auth/profile",
        profile
    );

    return response.data;
};

export default api;
export const getProductById = async (id) => {

    const response = await api.get(`/products/${id}`);

    return response.data;
};

export const getReviews = async (productId) => {

    const response = await api.get(`/reviews/${productId}`);

    return response.data;
};

export const createReview = async (productId, review) => {

    const response = await api.post(
        `/reviews/${productId}`,
        review
    );

    return response.data;
};
// CART APIs

export const getCart = async () => {

    const response = await api.get("/cart");

    return response.data;
};

export const addToCart = async (productId, quantity = 1) => {

    const response = await api.post("/cart", {
        productId,
        quantity
    });

    return response.data;
};

export const updateCartQuantity = async (
    productId,
    quantity
) => {

    const response = await api.post("/cart", {
        productId,
        quantity,
        replace: true
    });

    return response.data;
};

export const removeCartItem = async (productId) => {

    const response = await api.delete(
        `/cart/${productId}`
    );

    return response.data;
};

export const clearCart = async () => {

    const response = await api.delete("/cart");

    return response.data;
};


// WISHLIST APIs

export const getWishlist = async () => {

    const response = await api.get("/wishlist");

    return response.data;
};

export const addToWishlist = async (productId) => {

    const response = await api.post("/wishlist", {
        productId
    });

    return response.data;
};

export const removeFromWishlist = async (productId) => {

    const response = await api.delete(
        `/wishlist/${productId}`
    );

    return response.data;
};
// ORDER APIs

export const getPaymentConfig = async () => {
    const response = await api.get(
        "/orders/payment-config"
    );

    return response.data;
};

export const placeOrder = async (orderData) => {
    const response = await api.post(
        "/orders",
        orderData
    );

    return response.data;
};

export const verifyPayment = async (paymentData) => {
    const response = await api.post(
        "/orders/verify-payment",
        paymentData
    );

    return response.data;
};

export const getMyOrders = async () => {
    const response = await api.get("/orders/my");

    return response.data;
};

export const getOrderById = async (id) => {
    const response = await api.get(`/orders/${id}`);

    return response.data;
};