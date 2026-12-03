import { useState } from "react";

import {
    Search,
    UserRound,
    Heart,
    ShoppingBag,
    Menu,
    X,
    Sparkles
} from "lucide-react";

function Navbar({ onSearch }) {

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
                Discover your glow — exclusive beauty offers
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

                <a href="#" className="logo">
                    LUMORA<span>.</span>
                </a>

                <nav className={menuOpen
                    ? "nav-links open"
                    : "nav-links"}>

                    <a href="#" onClick={() => {
                        onSearch("");
                        setMenuOpen(false);
                    }}>
                        Home
                    </a>

                    <a href="#products"
                        onClick={() => setMenuOpen(false)}>
                        Shop
                    </a>

                    <a href="#categories"
                        onClick={() => setMenuOpen(false)}>
                        Categories
                    </a>

                    <a href="#offers"
                        onClick={() => setMenuOpen(false)}>
                        Offers
                    </a>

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
                        onChange={(e) => {
                            setSearch(e.target.value);

                            if (!e.target.value) {
                                onSearch("");
                            }
                        }}
                    />

                    <button
                        type="submit"
                        aria-label="Search"
                    >
                        <Search size={19} />
                    </button>
                </form>

                <div className="nav-icons">

                    <button
                        className="icon-button"
                        title="Account — coming in Phase 4"
                        aria-label="Account, coming soon"
                        disabled
                    >
                        <UserRound size={22} />
                    </button>

                    <button
                        className="icon-button"
                        title="Wishlist — coming in Phase 6"
                        aria-label="Wishlist, coming soon"
                        disabled
                    >
                        <Heart size={22} />
                    </button>

                    <button
                        className="icon-button"
                        title="Cart — coming in Phase 6"
                        aria-label="Cart, coming soon"
                        disabled
                    >
                        <ShoppingBag size={22} />
                    </button>

                </div>

            </header>
        </>
    );
}

export default Navbar;