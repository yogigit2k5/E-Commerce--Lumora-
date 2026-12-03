import { Link } from "react-router-dom";
import {
    Sparkles,
    Heart
} from "lucide-react";

function Footer() {

    return (
        <footer className="footer">

            <div className="footer-grid">

                <div className="footer-brand">

    <Link to="/" className="logo">
        LUMORA<span>.</span>
    </Link>

                    <p>
                        Beauty that celebrates you.
                        Discover everyday essentials for
                        your unique self-care journey.
                    </p>

                    <span className="footer-tag">
                        <Sparkles size={15} />
                        Made for your glow.
                    </span>

                </div>

                <div>
    <h3>Explore</h3>

    <Link to="/">Home</Link>

    <Link to="/#categories">Categories</Link>

    <Link to="/shop">Shop All Products</Link>

    <Link to="/#offers">Offers</Link>
</div>

                <div>
    <h3>Our Collection</h3>

    <Link to="/shop">Skincare & Beauty</Link>

    <Link to="/#categories">Browse Categories</Link>

    <Link to="/shop?maxPrice=500">Under ₹500</Link>
</div>

                <div>
                    <h3>About LUMORA</h3>
                    <p>
                        A MERN stack beauty e-commerce
                        platform developed as a capstone project.
                    </p>
                </div>

            </div>

            <div className="footer-bottom">

                <span>
                    © {new Date().getFullYear()} LUMORA.
                    All rights reserved.
                </span>

                <span>
                    Built with <Heart size={13} /> and MERN
                </span>

            </div>

        </footer>
    );
}

export default Footer;