import {
    useEffect,
    useRef,
    useState
} from "react";

import { ShopContext } from "./shop";
import { useAuth } from "./auth";

import {
    getCart,
    getWishlist,
    addToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    addToWishlist,
    removeFromWishlist
} from "../services/api";

const emptyCart = {
    items: [],
    count: 0,
    subtotal: 0,
    shipping: 0,
    total: 0
};

function ShopSession({ children, userId }) {

    const [cart, setCart] = useState(emptyCart);

    const [wishlist, setWishlist] = useState([]);

    const [loading, setLoading] = useState(
        Boolean(userId)
    );

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [retry, setRetry] = useState(0);

    const locked = useRef(false);

    useEffect(() => {

        if (!userId) return;

        let active = true;

        const loadShoppingData = async () => {

            setLoading(true);
            setError("");

            try {

                const [cartData, wishlistData] =
                    await Promise.all([
                        getCart(),
                        getWishlist()
                    ]);

                if (active) {

                    setCart(cartData);
                    setWishlist(wishlistData.products);
                }

            } catch (err) {

                if (active) {

                    setError(
                        err.response?.data?.message ||
                        "Unable to load shopping data"
                    );
                }

            } finally {

                if (active) setLoading(false);
            }
        };

        loadShoppingData();

        return () => {
            active = false;
        };

    }, [userId, retry]);

    const perform = async (operation, successMessage) => {

        if (!userId || locked.current || loading) {
            return false;
        }

        locked.current = true;

        setBusy(true);
        setError("");
        setNotice("");

        try {

            await operation();

            setNotice(successMessage);

            return true;

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );

            return false;

        } finally {

            locked.current = false;
            setBusy(false);
        }
    };

    const addProduct = (productId, quantity = 1) => {

        return perform(async () => {

            const data = await addToCart(
                productId,
                quantity
            );

            setCart(data);

        }, "Product added to cart");
    };

    const changeQuantity = (productId, quantity) => {

        return perform(async () => {

            const data = await updateCartQuantity(
                productId,
                quantity
            );

            setCart(data);

        }, "Cart updated");
    };

    const removeProduct = (productId) => {

        return perform(async () => {

            const data = await removeCartItem(productId);

            setCart(data);

        }, "Product removed from cart");
    };

    const emptyShoppingCart = () => {

        return perform(async () => {

            const data = await clearCart();

            setCart(data);

        }, "Cart cleared");
    };

    const isWishlisted = (productId) => {

        return wishlist.some(
            product => product._id === productId
        );
    };

    const toggleWishlist = (productId) => {

        const exists = isWishlisted(productId);

        return perform(async () => {

            const data = exists
                ? await removeFromWishlist(productId)
                : await addToWishlist(productId);

            setWishlist(data.products);

        }, exists
            ? "Removed from wishlist"
            : "Saved to wishlist"
        );
    };

    const moveToCart = (productId) => {

        return perform(async () => {

            const cartData = await addToCart(
                productId,
                1
            );

            setCart(cartData);

            const wishlistData =
                await removeFromWishlist(productId);

            setWishlist(wishlistData.products);

        }, "Product moved to cart");
    };

    return (

        <ShopContext.Provider value={{
            cart,
            wishlist,
            loading,
            busy,
            error,
            notice,
            addProduct,
            changeQuantity,
            removeProduct,
            emptyShoppingCart,
            isWishlisted,
            toggleWishlist,
            moveToCart,
            retryLoad: () => setRetry(r => r + 1),
            dismissMessages: () => {
                setError("");
                setNotice("");
            }
        }}>

            {children}

        </ShopContext.Provider>
    );
}

function ShopProvider({ children }) {

    const { user } = useAuth();

    return (

        <ShopSession
            key={user?._id || "guest"}
            userId={user?._id}
        >
            {children}
        </ShopSession>
    );
}

export default ShopProvider;