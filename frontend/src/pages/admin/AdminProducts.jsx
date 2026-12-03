import { useEffect, useState } from "react";

import { Plus, Pencil, Trash2 } from "lucide-react";

import {
    getAdminProducts,
    getAdminCategories,
    createProduct,
    updateProduct,
    deleteProduct
} from "../../services/adminApi";

const initialForm = {
    name: "",
    sku: "",
    brand: "LUMORA",
    description: "",
    category: "",
    price: "",
    originalPrice: "",
    stock: "",
    image: "",
    featured: false
};

function AdminProducts() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        let active = true;

        Promise.all([
            getAdminProducts(),
            getAdminCategories()
        ])
            .then(([productData, categoryData]) => {
                if (active) {
                    setProducts(productData.products);
                    setCategories(categoryData.categories);
                }
            })
            .catch(err => {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load products"
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [reload]);

    const openCreate = () => {
        setEditing(null);
        setForm({ ...initialForm });
        setShowForm(true);
        setError("");
        setMessage("");
    };

    const openEdit = product => {

        setEditing(product._id);

        setForm({
            name: product.name,
            sku: product.sku,
            brand: product.brand,
            description: product.description,
            category: product.category?._id || "",
            price: product.price,
            originalPrice: product.originalPrice ?? product.price,
            stock: product.stock,
            image: product.image || "",
            featured: product.featured
        });

        setShowForm(true);
        setError("");
        setMessage("");

        window.scrollTo(0, 0);
    };

    const handleChange = event => {

        const { name, value, type, checked } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async event => {

        event.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {

            const data = {
                ...form,
                price: Number(form.price),
                originalPrice: Number(form.originalPrice),
                stock: Number(form.stock)
            };

            const result = editing
                ? await updateProduct(editing, data)
                : await createProduct(data);

            setMessage(result.message);
            setShowForm(false);
            setReload(r => r + 1);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to save product"
            );

        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async product => {

        if (!window.confirm(`Delete ${product.name}?`)) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {

            const result = await deleteProduct(product._id);

            setMessage(result.message);
            setReload(r => r + 1);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete product"
            );

        } finally {
            setBusy(false);
        }
    };

    const filtered = products.filter(product =>

        `${product.name} ${product.sku} ${product.brand}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <>
            <div className="admin-heading admin-heading-row">

                <div>
                    <h1>Products</h1>
                    <p>Manage catalogue, pricing and inventory.</p>
                </div>

                <button
                    className="primary-button"
                    onClick={openCreate}
                    disabled={busy}
                >
                    <Plus size={18} />
                    Add Product
                </button>

            </div>

            {message && (
                <div className="auth-success">{message}</div>
            )}

            {error && (
                <div className="auth-error" role="alert">
                    {error}
                </div>
            )}

            {showForm && (

                <section className="admin-panel">

                    <h2>
                        {editing ? "Edit Product" : "Add Product"}
                    </h2>

                    <form
                        className="admin-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="admin-form-grid">

                            {[
                                ["name", "Product Name", "text"],
                                ["sku", "SKU", "text"],
                                ["brand", "Brand", "text"],
                                ["price", "Selling Price (₹)", "number"],
                                ["originalPrice", "Original Price (₹)", "number"],
                                ["stock", "Stock Quantity", "number"],
                                ["image", "Image URL (Optional)", "text"]
                            ].map(([name, label, type]) => (

                                <label key={name}>
                                    {label}

                                    <input
                                        name={name}
                                        type={type}
                                        value={form[name]}
                                        onChange={handleChange}
                                        min={type === "number" ? 0 : undefined}
                                        step={name === "stock" ? "1" : "0.01"}
                                        required={name !== "image"}
                                    />

                                </label>

                            ))}

                            <label>
                                Category

                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    {categories.map(category => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}

                                </select>

                            </label>

                        </div>

                        <label>
                            Product Description

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="admin-checkbox">

                            <input
                                name="featured"
                                type="checkbox"
                                checked={form.featured}
                                onChange={handleChange}
                            />

                            Featured on homepage

                        </label>

                        <div className="admin-actions">

                            <button
                                className="primary-button"
                                disabled={busy}
                            >
                                {busy ? "Saving..." : "Save Product"}
                            </button>

                            <button
                                type="button"
                                className="admin-secondary"
                                disabled={busy}
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </section>
            )}

            <section className="admin-panel">

                <input
                    className="admin-search"
                    placeholder="Search products..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <div className="admin-table-wrap">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Featured</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtered.map(product => (

                                <tr key={product._id}>

                                    <td>
                                        <strong>{product.name}</strong>
                                        <small>{product.sku}</small>
                                    </td>

                                    <td>{product.category?.name}</td>

                                    <td>₹{product.price}</td>

                                    <td>

                                        <span className={
                                            product.stock <= 5
                                                ? "out-of-stock"
                                                : "in-stock"
                                        }>
                                            {product.stock}
                                        </span>

                                    </td>

                                    <td>
                                        {product.featured ? "Yes" : "No"}
                                    </td>

                                    <td>
                                        <div className="admin-actions">

                                            <button
                                                className="admin-edit"
                                                disabled={busy}
                                                aria-label={`Edit ${product.name}`}
                                                onClick={() => openEdit(product)}
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                className="admin-delete"
                                                disabled={busy}
                                                aria-label={`Delete ${product.name}`}
                                                onClick={() => handleDelete(product)}
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>

                {loading ? (
                    <p>Loading products...</p>
                ) : filtered.length === 0 ? (
                    <p>No products found.</p>
                ) : (
                    <p className="admin-count">
                        Showing {filtered.length} products
                    </p>
                )}

            </section>
        </>
    );
}

export default AdminProducts;