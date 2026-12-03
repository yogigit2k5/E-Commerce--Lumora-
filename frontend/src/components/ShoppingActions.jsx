import {
    Heart,
    ShoppingBag
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/auth";
import { useShop } from "../context/shop";

function ShoppingActions({
    product,
    quantity = 1,
    mode = "card"
}) {

    const navigate = useNavigate();

    const { user, loading: authLoading } = useAuth();

    const {
        addProduct,
        toggleWishlist,
        isWishlisted,
        busy,
        loading
    } = useShop();

    const saved = isWishlisted(product._id);

    const handleCart = async () => {

        if (!user) {
            return navigate("/login");
        }

        await addProduct(product._id, quantity);
    };

    const handleWishlist = async () => {

        if (!user) {
            return navigate("/login");
        }

        await toggleWishlist(product._id);
    };

    const wishlistButton = (

        <button
            type="button"
            className={
                mode === "details"
                    ? "details-wishlist"
                    : "wishlist-button"
            }
            aria-label={saved
                ? "Remove from wishlist"
                : "Add to wishlist"}
            aria-pressed={saved}
            disabled={busy || loading || authLoading}
            onClick={handleWishlist}
        >

            <Heart
                size={21}
                fill={saved ? "#8957c7" : "none"}
            />

        </button>
    );

    const cartButton = (

        <button
            type="button"
            className={
                mode === "details"
                    ? "primary-button"
                    : "add-cart-button"
            }
            aria-label={`Add ${product.name} to cart`}
            disabled={
                busy ||
                loading ||
                authLoading ||
                product.stock === 0
            }
            onClick={handleCart}
        >

            <ShoppingBag size={19} />

            {mode === "details" && (
                product.stock > 0
                    ? "Add to Cart"
                    : "Out of Stock"
            )}

        </button>
    );

    if (mode === "wishlist") {
        return wishlistButton;
    }

    if (mode === "details") {

        return (
            <>
                {cartButton}
                {wishlistButton}
            </>
        );
    }

    return cartButton;
}

export default ShoppingActions;