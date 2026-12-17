import { Tabs } from "antd";
import DescriptionBox from "../DescriptionBox/DescriptionBox";
import ReviewsBox from "../ReviewsBox/ReviewsBox";

const Description = ({ product, reviews, totalReviews, fetchReviews }) => {
  const items = [
    {
      key: "description",
      label: <span className="font-semibold">Product Details</span>,
      children: <DescriptionBox description={product.description} />,
    },
    {
      key: "reviews",
      label: (
        <span className="font-semibold">
          Ratings & Reviews ({totalReviews})
        </span>
      ),
      children: (
        <ReviewsBox
          product={product}
          reviews={reviews}
          fetchReviews={fetchReviews}
        />
      ),
    },
  ];

  return (
    <section className="lazada-container mt-5">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-4 md:p-6">
        <Tabs defaultActiveKey="description" items={items} />
      </div>
    </section>
  );
};

export default Description;
