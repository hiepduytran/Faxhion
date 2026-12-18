import { useState, useEffect } from "react";
import Item from "@/components/shop/Item/Item";
import SkeletonGrid from "@/components/common/SkeletonGrid";
import { productsApi } from "@/lib/api/products.api";

const RelatedProducts = ({ category, currentProductId }) => {
  const [relatedProduct, setRelatedProduct] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const req = category
      ? productsApi
          .listFiltered({ category, limit: 8 })
          .then((res) => (Array.isArray(res) ? res : res?.products || []))
      : productsApi.getPopularInWomen();

    req
      .then((data) => {
        const filtered = (data || []).filter((p) => p.id !== currentProductId).slice(0, 4);
        setRelatedProduct(filtered);
      })
      .catch((error) => console.error("Error fetching related products:", error))
      .finally(() => setLoading(false));
  }, [category, currentProductId]);

  if (!loading && relatedProduct.length === 0) return null;

  return (
    <section className="lazada-container mt-5">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="m-0 text-base md:text-lg font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">
            People Also Viewed
          </h2>
        </div>
        <div className="p-4">
          {loading ? (
            <SkeletonGrid count={4} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
              {relatedProduct.map((item) => (
                <Item
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  image={item.image}
                  new_price={item.new_price}
                  old_price={item.old_price}
                  avgRating={item.avgRating}
                  soldCount={item.soldCount}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default RelatedProducts;
