import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Empty } from "antd";
import { useShop } from "@/hooks/useShop";
import BreadCrum from "@/components/shop/BreadCrums/BreadCrum";
import ProductDisplay from "@/components/shop/ProductDisplay/ProductDisplay";
import Description from "@/components/shop/Description/Description";
import RelatedProducts from "@/components/shop/RelatedProducts/RelatedProducts";
import { reviewsApi } from "@/lib/api/reviews.api";

const Product = () => {
  const { all_product } = useShop();
  const { productId } = useParams();
  const product = all_product.find((item) => item.id === Number(productId));

  const [reviews, setReviews] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);

  const fetchReviews = useCallback(async () => {
    if (!product) return;
    try {
      const list = await reviewsApi.listByProduct(product.id);
      const approvedReviews = list.filter((review) => review.approved);
      setReviews(approvedReviews);
      setTotalReviews(approvedReviews.length);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  }, [product]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  if (!product) {
    return (
      <div className="lazada-container py-16">
        <div className="bg-white dark:bg-slate-900 rounded-md p-12 border border-slate-200 dark:border-slate-800">
          <Empty description="Product not found" />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <BreadCrum product={product} />
      <ProductDisplay
        product={product}
        reviews={reviews}
        totalReviews={totalReviews}
      />
      <Description
        product={product}
        reviews={reviews}
        totalReviews={totalReviews}
        fetchReviews={fetchReviews}
      />
      <RelatedProducts category={product.category} currentProductId={product.id} />
    </div>
  );
};

export default Product;
