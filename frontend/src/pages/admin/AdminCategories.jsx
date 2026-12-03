import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import {
    getAdminCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from "../../services/adminApi";

function AdminCategories() {

    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editing, setEditing] = useState(null);
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        let active = true;

        getAdminCategories()
            .then(data => {
                if (active) {
                    setCategories(data.categories);
                }
            })
            .catch(() => {
                if (active) {
                    setError("Unable to load categories");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [reload]);

    const resetForm = () => {
        setName("");
        setDescription("");
        setEditing(null);
    };

    const handleSubmit = async event => {

        event.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {

            const result = editing

                ? await updateCategory(editing, {
                    name,
                    description
                })

                : await createCategory({
                    name,
                    description
                });

            setMessage(result.message);
            resetForm();
            setReload(r => r + 1);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to save category"
            );

        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async category => {

        if (!window.confirm(`Delete ${category.name}?`)) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {

            const result = await deleteCategory(category._id);

            setMessage(result.message);
            setReload(r => r + 1);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete category"
            );

        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <div className="admin-heading">
                <h1>Categories</h1>
                <p>Organize your product collection.</p>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {message && <div className="auth-success">{message}</div>}

            <section className="admin-panel">

                <h2>
                    {editing ? "Edit Category" : "Add Category"}
                </h2>

                <form
                    className="admin-form"
                    onSubmit={handleSubmit}
                >

                    <label>
                        Category Name

                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </label>

                    <label>
                        Description

                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            maxLength={500}
                        />
                    </label>

                    <div className="admin-actions">

                        <button
                            className="primary-button"
                            disabled={busy}
                        >
                            {busy ? "Saving..." : "Save Category"}
                        </button>

                        {editing && (
                            <button
                                type="button"
                                className="admin-secondary"
                                onClick={resetForm}
                                disabled={busy}
                            >
                                Cancel
                            </button>
                        )}

                    </div>

                </form>

            </section>

            <section className="admin-panel">

                <h2>All Categories</h2>

                {loading ? (
                    <p>Loading categories...</p>
                ) : (

                    <div className="admin-table-wrap">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Description</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {categories.map(category => (

                                    <tr key={category._id}>

                                        <td>{category.name}</td>

                                        <td>{category.description}</td>

                                        <td>
                                            <div className="admin-actions">

                                                <button
                                                    className="admin-edit"
                                                    aria-label="Edit category"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        setEditing(category._id);
                                                        setName(category.name);
                                                        setDescription(
                                                            category.description || ""
                                                        );
                                                    }}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="admin-delete"
                                                    aria-label="Delete category"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        handleDelete(category)}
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
                )}

            </section>

        </>
    );
}

export default AdminCategories;