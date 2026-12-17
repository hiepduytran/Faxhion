import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AppstoreOutlined, RightOutlined } from "@ant-design/icons";
import Item from "@/components/shop/Item/Item";
import SkeletonGrid from "@/components/common/SkeletonGrid";
import { productsApi } from "@/lib/api/products.api";

const NewCollections = ({ forwardRef }) => {
  const [newCollections, setNewCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsApi
      .getNewCollection()
      .then((data) => setNewCollections(data || []))
      .catch((error) => console.error("Error fetching new collection:", error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="lazada-container mt-5" ref={forwardRef}>
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <AppstoreOutlined className="text-[#0F146D] dark:text-[#F57224] text-lg" />
            <h2 className="m-0 text-base md:text-lg font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">
              Just For You · New Collections
            </h2>
          </div>
          <Link
            to="/men"
            className="text-xs md:text-sm font-semibold text-[#F57224] hover:text-[#D85B12] flex items-center gap-1 no-underline"
          >
            EXPLORE ALL <RightOutlined className="text-[11px]" />
          </Link>
        </div>

        <div className="p-4">
          {loading ? (
            <SkeletonGrid count={8} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
              {newCollections.map((item) => (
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

export default NewCollections;
