import axios from "axios";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
    timeout: 10000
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

export default api;