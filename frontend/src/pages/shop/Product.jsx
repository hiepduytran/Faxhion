import { useContext, useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "@/context/ShopContext";
import BreadCrum from "@/components/shop/BreadCrums/BreadCrum";
import ProductDisplay from "@/components/shop/ProductDisplay/ProductDisplay";
import Description from "@/components/shop/Description/Description";
import RelatedProducts from "@/components/shop/RelatedProducts/RelatedProducts";
import { reviewsApi } from "@/lib/api/reviews.api";

const Product = () => {
  const { all_product } = useContext(ShopContext);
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
    return null;
  }

  return (
    <div>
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
      <RelatedProducts />
    </div>
  );
};

export default Product;
