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
const categoryPhotos = {
    "Skincare": "/products/rose-water-face-mist.webp",
    "Makeup": "/products/peach-bloom-blush.webp",
    "Haircare": "/products/argan-repair-shampoo.webp",
    "Fragrance": "/products/midnight-bloom-perfume.webp",
    "Body Care": "/products/coconut-body-butter.webp",
    "Beauty Tools": "/products/professional-makeup-brush-set.webp"
};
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

            <section className="hero campaign-hero">

    <div className="campaign-content">

        <span className="campaign-eyebrow">
            BEAUTY · SKINCARE · WELLNESS
        </span>

        <h1>
            Glow Naturally,
            <br />
            <em>Everyday.</em>
        </h1>

        <p>
            Curated beauty essentials for healthy,
            radiant and confident you.
        </p>

        <Link to="/shop" className="campaign-button">
            Shop Now
            <ArrowRight size={22} />
        </Link>

        <div className="campaign-benefits">

            <div>
                <Sparkles size={27} />
                <span>Beauty Essentials</span>
            </div>

            <div>
                <ShieldCheck size={27} />
                <span>Secure Checkout</span>
            </div>

            <div>
                <Truck size={27} />
                <span>Pan-India Delivery</span>
            </div>

        </div>

    </div>

    <div className="campaign-artwork">
        <img
            src="/lumora-campaign-hero.webp"
            alt="LUMORA luxury skincare and makeup collection"
            fetchPriority="high"
        />
    </div>

</section>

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
                                    {categoryPhotos[category.name] ? (
    <img
        src={categoryPhotos[category.name]}
        alt={category.name}
        loading="lazy"
    />
) : (
    <Icon size={39} strokeWidth={1.4} />
)}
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
        DISCOVER YOUR BEAUTY RITUAL
    </span>

    <h2>
        Beauty for <em>every mood.</em>
    </h2>

    <p>
        Find your favourites. Create your own glow.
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