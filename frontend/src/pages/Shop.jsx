import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    SlidersHorizontal,
    SearchX,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import ProductCard from "../components/ProductCard";

import {
    getProducts,
    getCategories
} from "../services/api";

function Shop() {

    const [params, setParams] = useSearchParams();

    const search = params.get("search") || "";
    const category = params.get("category") || "";
    const sort = params.get("sort") || "";
    const maxPrice = params.get("maxPrice") || "";
    const page = Math.max(1, Number(params.get("page")) || 1);

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [categoryError, setCategoryError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {

        let active = true;

        getCategories()
            .then(data => {
                if (active) {
                    setCategories(data.categories);
                    setCategoryError("");
                }
            })
            .catch(() => {
                if (active) {
                    setCategoryError(
                        "Unable to load categories."
                    );
                }
            });

        return () => {
            active = false;
        };

    }, [retry]);

    useEffect(() => {

        let active = true;

        const loadProducts = async () => {

            setLoading(true);
            setError("");

            try {

                const filters = {
                    page,
                    limit: 12
                };

                if (search) filters.search = search;
                if (category) filters.category = category;
                if (sort) filters.sort = sort;
                if (maxPrice) filters.maxPrice = maxPrice;

                const data = await getProducts(filters);

                if (active) {

                    setProducts(data.products);
                    setTotal(data.total);
                    setTotalPages(data.totalPages);
                }

            } catch {

                if (active) {
                    setError(
                        "Unable to load products. Try again."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProducts();

        return () => {
            active = false;
        };

    }, [search, category, sort, maxPrice, page, retry]);

    const updateFilter = (key, value) => {

        const updated = new URLSearchParams(params);

        if (value) {
            updated.set(key, value);
        } else {
            updated.delete(key);
        }

        if (key !== "page") {
            updated.delete("page");
        }

        setParams(updated);
    };

    const changePage = (newPage) => {

        updateFilter("page", String(newPage));

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    return (

        <main className="shop-page">

            <section className="shop-banner">

                <span className="section-label">
                    THE LUMORA COLLECTION
                </span>

                <h1>Find your glow.</h1>

                <p>
                    Explore our complete beauty collection.
                </p>

            </section>

            <div className="shop-layout">

                <aside className="shop-filters">

                    <h2>
                        <SlidersHorizontal size={20} />
                        Filters
                    </h2>

                    <div className="filter-group">

                        <h3>Categories</h3>

                        {categoryError && (
                            <p className="error-message">
                                {categoryError}
                            </p>
                        )}

                        <label className="filter-option">

                            <input
                                type="radio"
                                name="category"
                                checked={!category}
                                onChange={() =>
                                    updateFilter("category", "")}
                            />

                            All Products

                        </label>

                        {categories.map(item => (

                            <label
                                className="filter-option"
                                key={item._id}
                            >

                                <input
                                    type="radio"
                                    name="category"
                                    checked={category === item._id}
                                    onChange={() =>
                                        updateFilter(
                                            "category",
                                            item._id
                                        )}
                                />

                                {item.name}

                            </label>

                        ))}

                    </div>

                    <div className="filter-group">

                        <h3>Price Range</h3>

                        {[
                            ["", "All Prices"],
                            ["500", "Under ₹500"],
                            ["1000", "Under ₹1,000"],
                            ["1500", "Under ₹1,500"],
                            ["2000", "Under ₹2,000"]
                        ].map(([value, label]) => (

                            <label
                                key={value}
                                className="filter-option"
                            >

                                <input
                                    type="radio"
                                    name="price"
                                    checked={maxPrice === value}
                                    onChange={() =>
                                        updateFilter(
                                            "maxPrice",
                                            value
                                        )}
                                />

                                {label}

                            </label>

                        ))}

                    </div>

                    <button
                        className="clear-filters"
                        onClick={() => setParams({})}
                    >
                        Clear All Filters
                    </button>

                </aside>

                <section className="shop-results">

                    <div className="shop-toolbar">

                        <div>

                            <h2>
                                {search
                                    ? `Results for "${search}"`
                                    : "Shop All Products"}
                            </h2>

                            <p>
                                {loading
                                    ? "Loading products..."
                                    : `${total} products found`}
                            </p>

                        </div>

                        <select
                            aria-label="Sort products"
                            value={sort}
                            onChange={e =>
                                updateFilter(
                                    "sort",
                                    e.target.value
                                )}
                        >

                            <option value="">
                                Newest
                            </option>

                            <option value="price-low">
                                Price: Low to High
                            </option>

                            <option value="price-high">
                                Price: High to Low
                            </option>

                            <option value="rating">
                                Highest Rated
                            </option>

                            <option value="name">
                                Name: A-Z
                            </option>

                        </select>

                    </div>

                    {loading ? (

                        <div className="product-grid">

                            {Array.from(
                                { length: 6 },
                                (_, i) => (
                                    <div
                                        key={i}
                                        className="skeleton-card"
                                    />
                                )
                            )}

                        </div>

                    ) : error ? (

                        <div className="empty-state">

                            <p>{error}</p>

                            <button
                                className="primary-button"
                                onClick={() =>
                                    setRetry(r => r + 1)}
                            >
                                Try Again
                            </button>

                        </div>

                    ) : products.length === 0 ? (

                        <div className="empty-state">

                            <SearchX size={45} />

                            <h3>No products found</h3>

                            <button
                                className="primary-button"
                                onClick={() => setParams({})}
                            >
                                Clear Filters
                            </button>

                        </div>

                    ) : (

                        <div className="product-grid">

                            {products.map(product => (

                                <ProductCard
                                    key={product._id}
                                    product={product}
                                />

                            ))}

                        </div>

                    )}

                    {!loading && !error && totalPages > 1 && (

                        <div className="pagination">

                            <button
                                aria-label="Previous page"
                                disabled={page <= 1}
                                onClick={() =>
                                    changePage(page - 1)}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, i) => i + 1
                            ).map(number => (

                                <button
                                    key={number}
                                    className={number === page
                                        ? "active"
                                        : ""}
                                    onClick={() =>
                                        changePage(number)}
                                >
                                    {number}
                                </button>

                            ))}

                            <button
                                aria-label="Next page"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    changePage(page + 1)}
                            >
                                <ChevronRight size={20} />
                            </button>

                        </div>

                    )}

                </section>

            </div>

        </main>
    );
}

export default Shop;