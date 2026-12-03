import {
    Sparkles,
    Heart
} from "lucide-react";

function Footer() {

    return (
        <footer className="footer">

            <div className="footer-grid">

                <div className="footer-brand">

                    <a href="#" className="logo">
                        LUMORA<span>.</span>
                    </a>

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
                    <a href="#">Home</a>
                    <a href="#categories">Categories</a>
                    <a href="#products">Featured Products</a>
                    <a href="#offers">Offers</a>
                </div>

                <div>
                    <h3>Our Collection</h3>
                    <a href="#categories">Skincare</a>
                    <a href="#categories">Makeup</a>
                    <a href="#categories">Haircare</a>
                    <a href="#categories">Fragrance</a>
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