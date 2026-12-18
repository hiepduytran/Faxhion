import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Table, Rate, Input, Button, Switch, Space, Tag } from "antd";
import { DeleteOutlined, SendOutlined } from "@ant-design/icons";
import { reviewsApi } from "@/lib/api/reviews.api";

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draftReplies, setDraftReplies] = useState({});

  const fetchAllReviews = async () => {
    setLoading(true);
    try {
      const list = await reviewsApi.listAllAdmin();
      setReviews(list || []);
    } catch (error) {
      toast.error(error.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleApprove = async (reviewId, nextApproved) => {
    try {
      await reviewsApi.approve(reviewId, nextApproved);
      toast.success("Review status updated successfully");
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

  const columns = [
    {
      title: "User / Product",
      render: (_, r) => (
        <div>
          <strong>{r.user?.username || "User"}</strong>
          <div className="text-xs text-slate-400">Product #{r.productId}</div>
        </div>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      render: (val) => <Rate disabled value={val} className="text-xs" />,
    },
    {
      title: "Comment & Shop Reply",
      render: (_, r) => (
        <div className="space-y-2 max-w-md">
          <div className="text-sm">{r.comment}</div>
          <Space.Compact className="w-full">
            <Input
              size="small"
              placeholder="Write shop reply..."
              value={
                draftReplies[r._id] !== undefined
                  ? draftReplies[r._id]
                  : r.adminReply || ""
              }
              onChange={(e) =>
                setDraftReplies((prev) => ({
                  ...prev,
                  [r._id]: e.target.value,
                }))
              }
            />
            <Button
              size="small"
              type="primary"
              icon={<SendOutlined />}
              onClick={() => handleReplySubmit(r._id)}
            >
              Reply
            </Button>
          </Space.Compact>
        </div>
      ),
    },
    {
      title: "Approved",
      dataIndex: "approved",
      render: (approved, r) => (
        <Space>
          <Switch
            checked={Boolean(approved)}
            onChange={(checked) => handleToggleApprove(r._id, checked)}
          />
          <Tag color={approved ? "green" : "gold"}>
            {approved ? "Approved" : "Pending"}
          </Tag>
        </Space>
      ),
    },
    {
      title: "Delete",
      render: (_, r) => (
        <Button
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeReview(r._id)}
        />
      ),
    },
  ];

  return (
    <Card title={`Review Management (${reviews.length})`} className="shadow-sm">
      <Table
        rowKey={(r) => r._id || r.id}
        loading={loading}
        columns={columns}
        dataSource={reviews}
        scroll={{ x: 760 }}
        pagination={{ pageSize: 10 }}
      />
    </Card>
  );
};

export default ReviewManagement;
