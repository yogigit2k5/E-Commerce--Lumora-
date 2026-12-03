import { useState } from "react";

import { Link } from "react-router-dom";

import {
    Search,
    UserRound,
    Heart,
    ShoppingBag,
    Menu,
    X,
    Sparkles
} from "lucide-react";

import { useAuth } from "../context/auth";
import { useShop } from "../context/shop";

function Navbar({ onSearch }) {

    const { user } = useAuth();

    const {
        cart,
        wishlist
    } = useShop();

    const [search, setSearch] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const handleSearch = (event) => {

        event.preventDefault();

        onSearch(search.trim());

        setMenuOpen(false);
    };

    return (

        <>

            <div className="announcement">

                <Sparkles size={14} />

                Free shipping on orders of ₹999 or more

                <Sparkles size={14} />

            </div>

            <header className="navbar">

                <button
                    className="mobile-menu icon-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>

                <Link
                    to="/"
                    className="logo"
                    onClick={() => {
                        setSearch("");
                        setMenuOpen(false);
                    }}
                >
                    LUMORA<span>.</span>
                </Link>

                <nav className={
                    menuOpen
                        ? "nav-links open"
                        : "nav-links"
                }>

                    <Link
                        to="/"
                        onClick={() => setMenuOpen(false)}
                    >
                        Home
                    </Link>

                    <Link
                        to="/shop"
                        onClick={() => setMenuOpen(false)}
                    >
                        Shop
                    </Link>

                    <Link
                        to="/#categories"
                        onClick={() => setMenuOpen(false)}
                    >
                        Categories
                    </Link>

                    <Link
                        to="/#offers"
                        onClick={() => setMenuOpen(false)}
                    >
                        Offers
                    </Link>

                </nav>

                <form
                    className="search-box"
                    onSubmit={handleSearch}
                >

                    <input
                        type="search"
                        placeholder="Find your glow..."
                        aria-label="Search products"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <button
                        type="submit"
                        aria-label="Search"
                    >
                        <Search size={19} />
                    </button>

                </form>

                <div className="nav-icons">

                    <Link
                        to={user ? "/profile" : "/login"}
                        className="icon-button account-link"
                        aria-label="My account"
                        title={user?.name || "Sign in"}
                    >

                        <UserRound size={22} />

                        {user && (
                            <span className="account-dot" />
                        )}

                    </Link>

                    <Link
                        to="/wishlist"
                        className="icon-button nav-counter"
                        aria-label={`Wishlist, ${wishlist.length} items`}
                    >

                        <Heart size={22} />

                        {wishlist.length > 0 && (

                            <span className="counter-badge">
                                {wishlist.length}
                            </span>

                        )}

                    </Link>

                    <Link
                        to="/cart"
                        className="icon-button nav-counter"
                        aria-label={`Cart, ${cart.count} items`}
                    >

                        <ShoppingBag size={22} />

                        {cart.count > 0 && (

                            <span className="counter-badge">
                                {cart.count}
                            </span>

                        )}

                    </Link>

                </div>

            </header>

        </>
    );
}

export default Navbar;