import api from "./api";

export const getDashboard = async () =>
    (await api.get("/admin/dashboard")).data;

export const getAdminProducts = async () =>
    (await api.get("/admin/products")).data;

export const createProduct = async (data) =>
    (await api.post("/admin/products", data)).data;

export const updateProduct = async (id, data) =>
    (await api.put(`/admin/products/${id}`, data)).data;

export const deleteProduct = async (id) =>
    (await api.delete(`/admin/products/${id}`)).data;

export const getAdminCategories = async () =>
    (await api.get("/admin/categories")).data;

export const createCategory = async (data) =>
    (await api.post("/admin/categories", data)).data;

export const updateCategory = async (id, data) =>
    (await api.put(`/admin/categories/${id}`, data)).data;

export const deleteCategory = async (id) =>
    (await api.delete(`/admin/categories/${id}`)).data;

export const getAdminOrders = async () =>
    (await api.get("/admin/orders")).data;

export const updateOrder = async (id, orderStatus) =>
    (await api.put(`/admin/orders/${id}`, {
        orderStatus
    })).data;

export const getAdminCustomers = async () =>
    (await api.get("/admin/customers")).data;

export const getAdminReviews = async () =>
    (await api.get("/admin/reviews")).data;

export const deleteReview = async (id) =>
    (await api.delete(`/admin/reviews/${id}`)).data;