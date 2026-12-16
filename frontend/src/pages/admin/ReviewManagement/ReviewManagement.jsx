import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "./ReviewManagement.css";
import cross_icon from "@/assets/admin/cross_icon.png";
import { reviewsApi } from "@/lib/api/reviews.api";

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [draftApproved, setDraftApproved] = useState({});
  const [draftReplies, setDraftReplies] = useState({});
  const [editId, setEditId] = useState(null);

  const fetchAllReviews = async () => {
    try {
      const list = await reviewsApi.listAllAdmin();
      setReviews(list);
    } catch (error) {
      toast.error(error.message || "Failed to load reviews");
    }
  };

  const handleUpdateStatus = async (reviewId) => {
    const approvedValue = draftApproved[reviewId];
    if (approvedValue === undefined) {
      setEditId(null);
      return;
    }

    try {
      await reviewsApi.approve(reviewId, approvedValue === "true" || approvedValue === true);
      toast.success("Review status updated successfully");
      setEditId(null);
      await fetchAllReviews();
    } catch (error) {
      toast.error(error.message || "Failed to update review");
    }
  };

  const handleReplySubmit = async (reviewId) => {
    const replyText = (draftReplies[reviewId] || "").trim();
    if (!replyText) {
      toast.error("Please enter a shop reply");
      return;
    }
    try {
      await reviewsApi.reply(reviewId, replyText);
      toast.success("Shop reply saved");
      await fetchAllReviews();
    } catch (error) {
      toast.error(error.message || "Failed to save reply");
    }
  };

  const removeReview = async (reviewId) => {
    try {
      await reviewsApi.remove(reviewId);
      setReviews((prev) => prev.filter((review) => review._id !== reviewId));
      toast.success("Review removed successfully");
    } catch (error) {
      toast.error(error.message || "Failed to remove review");
    }
  };

  useEffect(() => {
    fetchAllReviews();
  }, []);

  return (
    <div className="review-management">
      <h1>Review Management</h1>
      <div className="reviewmanagement-format-main">
        <p>ID</p>
        <p>Username</p>
        <p>ProductID</p>
        <p>Rating</p>
        <p>Comment</p>
        <p>Status</p>
        <p>Remove</p>
      </div>
      <div className="reviewmanagement-allproducts">
        <hr />
        {reviews.map((review) => {
          const currentValue =
            draftApproved[review._id] !== undefined
              ? String(draftApproved[review._id])
              : String(Boolean(review.approved));

          return (
            <div key={review._id}>
              <div className="reviewmanagement-format-main reviewmanagement-format">
                <p>{review._id}</p>
                <p>{review.user?.username}</p>
                <p>{review.productId}</p>
                <p>{review.rating}</p>
                <p>
                  {review.comment}
                  <div style={{ marginTop: "6px", display: "flex", gap: "4px" }}>
                    <input
                      type="text"
                      placeholder="Shop reply..."
                      value={
                        draftReplies[review._id] !== undefined
                          ? draftReplies[review._id]
                          : review.adminReply || ""
                      }
                      onChange={(e) =>
                        setDraftReplies((prev) => ({
                          ...prev,
                          [review._id]: e.target.value,
                        }))
                      }
                      style={{ fontSize: "12px", padding: "3px 6px", width: "120px" }}
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(review._id)}
                      style={{ fontSize: "11px" }}
                    >
                      Reply
                    </button>
                  </div>
                </p>
                <p>
                  <select
                    name="status"
                    value={currentValue}
                    onChange={(e) =>
                      setDraftApproved((prev) => ({
                        ...prev,
                        [review._id]: e.target.value,
                      }))
                    }
                    disabled={editId !== review._id}
                  >
                    <option value="true">Approved</option>
                    <option value="false">Disapproved</option>
                  </select>
                  <button
                    onClick={() => {
                      setEditId(review._id);
                      setDraftApproved((prev) => ({
                        ...prev,
                        [review._id]: String(Boolean(review.approved)),
                      }));
                    }}
                  >
                    Edit
                  </button>
                  <button onClick={() => handleUpdateStatus(review._id)}>
                    Update
                  </button>
                </p>
                <img
                  className="reviewmanagement-remove-icon"
                  src={cross_icon}
                  onClick={() => removeReview(review._id)}
                  alt="Remove"
                />
              </div>
              <hr />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewManagement;
