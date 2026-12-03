import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import {
    ArrowRight,
    Sparkles,
    Droplets,
    Palette,
    Flower2,
    Heart,
    Brush,
    Waves,
    ShieldCheck,
    Truck,
    PackageCheck,
    SearchX
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import { categoryColors } from "../services/categoryColors";

import {
    getProducts,
    getCategories
} from "../services/api";

const categoryIcons = {
    "Skincare": Droplets,
    "Makeup": Palette,
    "Haircare": Waves,
    "Fragrance": Flower2,
    "Body Care": Heart,
    "Beauty Tools": Brush
};

function Home({ search }) {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("");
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

                const params = {
                    limit: 100
                };

                if (search) {
                    params.search = search;
                }

                if (selectedCategory) {
                    params.category = selectedCategory;
                }

                if (!search && !selectedCategory) {
                    params.featured = true;
                    params.limit = 8;
                }

                const data = await getProducts(params);

                if (active) {
                    setProducts(data.products);
                }

            } catch {

                if (active) {
                    setError(
                        "Unable to load products. Please try again."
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

    }, [search, selectedCategory, retry]);

    const selectCategory = (id) => {

        setSelectedCategory(id);

        document
            .getElementById("products")
            ?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <main>

            {/* Hero Section */}

            <section className="hero">

                <div className="hero-content">

                    <span className="eyebrow">
                        <Sparkles size={16} />
                        THE NEW ERA OF BEAUTY
                    </span>

                    <h1>
                        Your beauty.
                        <br />
                        Your <em>glow.</em>
                    </h1>

                    <p>
                        Discover beauty essentials designed
                        to celebrate individuality,
                        confidence and everyday self-care.
                    </p>

                    <a
                        href="#categories"
                        className="primary-button"
                    >
                        Explore Collection
                        <ArrowRight size={19} />
                    </a>

                    <div className="hero-details">
                        36 products · 6 beauty categories
                    </div>

                </div>

                <div className="hero-visual"
                    aria-hidden="true">

                    <div className="hero-orb" />

                    <Sparkles
                        className="hero-sparkle sparkle-one"
                        size={40}
                    />

                    <Sparkles
                        className="hero-sparkle sparkle-two"
                        size={25}
                    />

                    <div className="hero-platform" />

                    <div className="hero-bottle bottle-one">
                        <span />
                        <Droplets size={40} />
                        <strong>LUMORA</strong>
                        <small>GLOW SERUM</small>
                    </div>

                    <div className="hero-bottle bottle-two">
                        <span />
                        <Flower2 size={38} />
                        <strong>LUMORA</strong>
                        <small>ROSE MIST</small>
                    </div>

                    <div className="hero-bottle bottle-three">
                        <span />
                        <Sparkles size={28} />
                        <strong>LUMORA</strong>
                        <small>DAILY GLOW</small>
                    </div>

                </div>

            </section>

            {/* Store Highlights */}

            <section className="benefits">

                <div>
                    <Truck />
                    <span>Pan-India Delivery</span>
                </div>

                <div>
                    <ShieldCheck />
                    <span>Secure Checkout</span>
                </div>

                <div>
                    <PackageCheck />
                    <span>Beauty Essentials</span>
                </div>

            </section>

            {/* Categories */}

            <section
                className="section-container"
                id="categories"
            >

                <div className="section-heading">
                    <span className="section-label">
                        FIND YOUR FAVOURITES
                    </span>

                    <h2>Shop by Category</h2>

                    <p>
                        A little something for every beauty routine.
                    </p>
                </div>

                {categoryError && (
                    <p className="error-message">
                        {categoryError}
                    </p>
                )}

                <div className="category-grid">

                    {categories.map(category => {

                        const Icon =
                            categoryIcons[category.name]
                            || Sparkles;

                        return (
                            <button
                                key={category._id}
                                className={
                                    selectedCategory === category._id
                                        ? "category-card active"
                                        : "category-card"
                                }
                                onClick={() =>
                                    selectCategory(category._id)}
                            >

                                <div
                                    className="category-circle"
                                    style={{
                                        background:
                                            categoryColors[category.name]
                                            || "#E8DDF9"
                                    }}
                                >
                                    <Icon
                                        size={39}
                                        strokeWidth={1.4}
                                    />
                                </div>

                                <h3>{category.name}</h3>

                                <span>
                                    Explore
                                    <ArrowRight size={13} />
                                </span>

                            </button>
                        );

                    })}

                </div>

            </section>

            {/* Products */}

            <section
                className="section-container products-section"
                id="products"
            >

                <div className="section-heading">

                    <span className="section-label">
                        THE LUMORA COLLECTION
                    </span>

                    <h2>
                        {search
                            ? `Results for "${search}"`
                            : selectedCategory
                                ? categories.find(
                                    c => c._id === selectedCategory
                                )?.name || "Products"
                                : "Featured Products"}
                    </h2>

                    <p>
                        Discover your next beauty favourite.
                    </p>

                </div>

                {selectedCategory && (
                    <button
                        className="text-button"
                        onClick={() =>
                            setSelectedCategory("")}
                    >
                        Clear category filter
                    </button>
                )}

                {loading ? (

                    <div className="product-grid">

                        {Array.from({ length: 8 }, (_, i) => (
                            <div
                                key={i}
                                className="skeleton-card"
                            />
                        ))}

                    </div>

                ) : error ? (

                    <div className="empty-state">

                        <p>{error}</p>

                        <button
                            className="primary-button"
                            onClick={() => setRetry(r => r + 1)}
                        >
                            Try Again
                        </button>

                    </div>

                ) : products.length === 0 ? (

                    <div className="empty-state">
                        <SearchX size={45} />
                        <h3>No products found</h3>
                        <p>Try searching for something else.</p>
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

            </section>

            {/* Promotional Banner */}

            <section
                className="promo-section"
                id="offers"
            >

                <div>
                    <span className="eyebrow">
                        YOUR SELF-CARE ERA
                    </span>

                    <h2>
                        Glow differently.
                    </h2>

                    <p>
                        Explore special prices across our
                        beauty and skincare collection.
                    </p>

                    <a
                        href="#categories"
                        className="light-button"
                    >
                        Discover More
                        <ArrowRight size={18} />
                    </a>
                </div>

                <Sparkles
                    className="promo-icon"
                    strokeWidth={0.8}
                    aria-hidden="true"
                />
            <div className="view-all-container">

    <Link
        to="/shop"
        className="primary-button"
    >
        View All Products
        <ArrowRight size={18} />
    </Link>

</div>
            </section>

        </main>
    );
}

export default Home;