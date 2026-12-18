import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { Select, Empty, Button, Tag } from "antd";
import Item from "../Item/Item";

const SearchResults = () => {
  const location = useLocation();
  const allProducts = location.state?.products || [];
  const searchKeyWord = location.state?.searchKeyWord || "";
  const [sortBy, setSortBy] = useState("1");

  const sortProducts = () => {
    switch (sortBy) {
      case "2":
        return allProducts.slice().sort((a, b) => a.new_price - b.new_price);
      case "3":
        return allProducts.slice().sort((a, b) => b.new_price - a.new_price);
      case "4":
        return allProducts
          .slice()
          .sort(
            (a: any, b: any) =>
              new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
          );
      default:
        return allProducts;
    }
  };

  const sorted = sortProducts();

  return (
    <div className="lazada-container py-6 space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100">
            Search Results for{" "}
            <span className="text-[#F57224]">"{searchKeyWord}"</span>
          </h1>
          <div className="text-xs text-slate-500 mt-0.5">
            Found <Tag color="orange" className="mx-1">{sorted.length}</Tag> matching products
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Sort By:</span>
          <Select
            value={sortBy}
            onChange={setSortBy}
            style={{ width: 185 }}
            options={[
              { value: "1", label: "Best Match" },
              { value: "2", label: "Price: Low to High" },
              { value: "3", label: "Price: High to Low" },
              { value: "4", label: "Newest" },
            ]}
          />
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 py-16">
          <Empty description={`No results found for "${searchKeyWord}"`}>
            <Link to="/">
              <Button type="primary">Back to Home</Button>
            </Link>
          </Empty>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
          {sorted.map((item) => (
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

export default SearchResults;
