import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Empty, Button } from "antd";
import { HeartFilled } from "@ant-design/icons";
import Item from "@/components/shop/Item/Item";
import SkeletonGrid from "@/components/common/SkeletonGrid";
import { usersApi } from "@/lib/api/users.api";

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi
      .getWishlist()
      .then((res) => setProducts(res.products || []))
      .catch((err) => console.error("Failed to fetch wishlist:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="lazada-container py-6 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm px-5 py-4 flex items-center justify-between">
        <h1 className="m-0 text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <HeartFilled className="text-red-500" />
          My Wishlist ({products.length})
        </h1>
      </div>

      {loading ? (
        <SkeletonGrid count={4} />
      ) : products.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 py-16">
          <Empty description="Your wishlist is empty. Click the heart icon on any product to save it here.">
            <Link to="/">
              <Button type="primary">Explore Products</Button>
            </Link>
          </Empty>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
          {products.map((item) => (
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
  );
};

export default Wishlist;
