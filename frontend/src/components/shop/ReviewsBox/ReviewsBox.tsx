import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Rate, Input, Button, Avatar, Empty, Image, Tag } from "antd";
import { UserOutlined, UploadOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { useAuth } from "@/hooks/useAuth";
import { ordersApi } from "@/lib/api/orders.api";
import { reviewsApi } from "@/lib/api/reviews.api";
import { uploadsApi } from "@/lib/api/uploads.api";

const ReviewsBox = ({ product, reviews, fetchReviews }) => {
  const { isAuthenticated } = useAuth();
  const [rating, setRating] = useState(5);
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
      setRating(5);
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
    <div className="space-y-6 py-2">
      {reviews.length === 0 ? (
        <Empty description="No customer reviews yet." />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {reviews.map((review) => (
            <div key={review._id || review.id} className="py-4 first:pt-0">
              <div className="flex items-start gap-3">
                <Avatar icon={<UserOutlined />} className="bg-[#0F146D] shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {review.user?.username || "Verified Customer"}
                    </span>
                    <Tag
                      color="green"
                      icon={<CheckCircleOutlined />}
                      className="text-[11px] m-0"
                    >
                      Verified Purchase
                    </Tag>
                  </div>
                  <Rate
                    disabled
                    value={review.rating}
                    className="text-xs text-amber-400 my-1"
                  />
                  <p className="m-0 text-sm text-slate-700 dark:text-slate-300">
                    {review.comment}
                  </p>

                  {Array.isArray(review.images) && review.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      <Image.PreviewGroup>
                        {review.images.map((img, i) => (
                          <Image
                            key={i}
                            src={img}
                            alt="Review"
                            width={68}
                            height={68}
                            className="object-cover rounded border border-slate-200"
                          />
                        ))}
                      </Image.PreviewGroup>
                    </div>
                  )}

                  {review.adminReply && (
                    <div className="mt-3 p-3 rounded bg-slate-50 dark:bg-slate-800 border-l-4 border-[#F57224] text-xs md:text-sm text-slate-600 dark:text-slate-300">
                      <strong className="text-[#0F146D] dark:text-[#F57224]">
                        Seller / Faxhion Reply:{" "}
                      </strong>
                      {review.adminReply}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isProductInOrder && (
        <div className="p-4 md:p-5 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
          <h3 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
            Write a Verified Review
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Your Rating:
            </span>
            <Rate value={rating} onChange={setRating} />
          </div>
          <Input.TextArea
            rows={3}
            placeholder="Share your experience with quality, fit, and delivery..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <UploadOutlined />
              <span>
                {imageFile ? imageFile.name : "Attach review photo (optional)"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
            <Button
              type="primary"
              loading={submitting}
              onClick={handleSubmitReview}
              className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-semibold"
            >
              Submit Review
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewsBox;
