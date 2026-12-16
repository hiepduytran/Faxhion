import { useState, useEffect } from "react";
import { FaStar } from "react-icons/fa";
import toast from "react-hot-toast";
import "./ReviewsBox.css";
import { useAuth } from "@/context/AuthContext";
import { ordersApi } from "@/lib/api/orders.api";
import { reviewsApi } from "@/lib/api/reviews.api";
import { uploadsApi } from "@/lib/api/uploads.api";

const ReviewsBox = ({ product, reviews, fetchReviews }) => {
  const { isAuthenticated } = useAuth();
  const [rating, setRating] = useState(null);
  const [hover, setHover] = useState(null);
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    if (!rating || !comment.trim()) {
      toast.error("Please select a rating and write a comment");
      return;
    }

    setSubmitting(true);
    try {
      const images = [];
      if (imageFile) {
        const uploaded = await uploadsApi.uploadReviewImage(imageFile);
        if (uploaded.image_url) images.push(uploaded.image_url);
      }

      await reviewsApi.create(product.id, { rating, comment, images });
      toast.success("Review submitted (pending admin approval)");
      fetchReviews();
      setRating(null);
      setComment("");
      setImageFile(null);
    } catch (error) {
      toast.error(error.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    ordersApi
      .listMyOrders()
      .then((list) => setOrders(list))
      .catch((error) => console.error("Error fetching orders:", error));
  }, [isAuthenticated]);

  const isProductInOrder = orders.some(
    (order) =>
      !["cancelled", "refunded"].includes(order.status) &&
      order.products.some((item) => item.productId === product.id)
  );

  return (
    <div>
      <div className="reviews-container">
        {reviews.map((review) => (
          <div key={review._id} className="review">
            <h3>{review.user?.username}</h3>
            <p>{review.comment}</p>
            <div className="stars">
              {[...Array(5)].map((_, i) => (
                <FaStar
                  key={i}
                  color={i < review.rating ? "#ffc107" : "#e4e5e9"}
                />
              ))}
            </div>
            {Array.isArray(review.images) && review.images.length > 0 && (
              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                {review.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt="Review"
                    style={{ width: "64px", height: "64px", objectFit: "cover", borderRadius: "6px" }}
                  />
                ))}
              </div>
            )}
            {review.adminReply && (
              <div
                style={{
                  marginTop: "10px",
                  padding: "10px 12px",
                  background: "#f3f4f6",
                  borderLeft: "3px solid #6079ff",
                  borderRadius: "4px",
                  fontSize: "13px",
                }}
              >
                <strong>Faxhion Shop Reply:</strong> {review.adminReply}
              </div>
            )}
          </div>
        ))}
      </div>

      {isProductInOrder && (
        <div className="my-review">
          {[...Array(5)].map((_, i) => {
            const currentRating = i + 1;
            return (
              <label key={i}>
                <input
                  type="radio"
                  name="rating"
                  value={currentRating}
                  onClick={() => setRating(currentRating)}
                />
                <FaStar
                  className="star"
                  size={30}
                  color={
                    currentRating <= (hover || rating) ? "#ffc107" : "#e4e5e9"
                  }
                  onMouseEnter={() => setHover(currentRating)}
                  onMouseLeave={() => setHover(null)}
                />
              </label>
            );
          })}
          <textarea
            placeholder="Enter your comment here"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div style={{ marginBottom: "10px" }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0] || null)}
            />
          </div>
          <button
            className="submit-review"
            disabled={submitting}
            onClick={handleSubmitReview}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewsBox;
