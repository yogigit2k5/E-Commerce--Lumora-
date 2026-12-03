import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";

import {
    getAdminReviews,
    deleteReview
} from "../../services/adminApi";

function AdminReviews() {

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        let active = true;

        getAdminReviews()
            .then(data => {
                if (active) {
                    setReviews(data.reviews);
                }
            })
            .catch(() => {
                if (active) {
                    setError("Unable to load reviews");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [reload]);

    const handleDelete = async id => {

        if (!window.confirm("Delete this customer review?")) {
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");

        try {

            const result = await deleteReview(id);

            setMessage(result.message);
            setReload(r => r + 1);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete review"
            );

        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <div className="admin-heading">
                <h1>Customer Reviews</h1>
                <p>Monitor ratings and customer feedback.</p>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {message && <div className="auth-success">{message}</div>}

            {loading && <p>Loading reviews...</p>}

            {!loading && reviews.length === 0 && (
                <div className="empty-state">
                    No reviews yet.
                </div>
            )}

            {reviews.map(review => (

                <section
                    className="admin-panel"
                    key={review._id}
                >

                    <div className="admin-heading-row">

                        <div>

                            <h2>
                                {review.product?.name || "Product"}
                            </h2>

                            <p>
                                By {review.user?.name || "Customer"}
                            </p>

                        </div>

                        <button
                            className="admin-delete"
                            aria-label="Delete review"
                            disabled={busy}
                            onClick={() => handleDelete(review._id)}
                        >
                            <Trash2 size={18} />
                        </button>

                    </div>

                    <div className="review-stars">

                        {[1, 2, 3, 4, 5].map(value => (

                            <Star
                                key={value}
                                size={19}
                                fill={value <= review.rating
                                    ? "#e3b85c"
                                    : "none"}
                            />

                        ))}

                    </div>

                    <p className="admin-review-comment">
                        {review.comment}
                    </p>

                    <small>
                        {new Date(review.createdAt)
                            .toLocaleDateString("en-IN")}
                    </small>

                </section>

            ))}

        </>
    );
}

export default AdminReviews;