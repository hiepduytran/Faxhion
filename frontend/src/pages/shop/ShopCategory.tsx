import { useState, useEffect, useCallback } from "react";
import { Input, InputNumber, Select, Pagination, Button, Empty, Tag, Rate } from "antd";
import { SearchOutlined, FilterOutlined, ReloadOutlined } from "@ant-design/icons";
import Item from "@/components/shop/Item/Item";
import SkeletonGrid from "@/components/common/SkeletonGrid";
import { productsApi } from "@/lib/api/products.api";

const PAGE_LIMIT = 8;

const ShopCategory = ({ banner, category }) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    minPrice: "",
    maxPrice: "",
    minRating: "",
    sort: "default",
    page: 1,
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productsApi.listFiltered({
        category,
        search: filters.search,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        minRating: filters.minRating,
        sort: filters.sort,
        page: filters.page,
        limit: PAGE_LIMIT,
      });
      setProducts(data.products || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Failed to fetch filtered products:", error);
    } finally {
      setLoading(false);
    }
  }, [category, filters]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, page: 1 }));
  }, [category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value ?? "", page: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      minPrice: "",
      maxPrice: "",
      minRating: "",
      sort: "default",
      page: 1,
    });
  };

  return (
    <div className="lazada-container py-5 space-y-5">
      {banner && (
        <div className="rounded-md overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 bg-white">
          <img
            className="w-full max-h-[260px] object-cover block"
            src={banner}
            alt={category}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Lazada Left Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <FilterOutlined className="text-[#F57224]" /> Filters
            </span>
            <Button
              type="link"
              size="small"
              icon={<ReloadOutlined />}
              onClick={resetFilters}
              className="p-0 text-xs text-slate-500 hover:text-[#F57224]"
            >
              Reset
            </Button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-slate-500">
              Search in {category}
            </div>
            <Input
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Filter by keyword..."
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-slate-500">
              Price Range ($)
            </div>
            <div className="flex items-center gap-2">
              <InputNumber
                min={0}
                placeholder="Min"
                value={filters.minPrice === "" ? null : Number(filters.minPrice)}
                onChange={(val) => updateFilter("minPrice", val === null ? "" : val)}
                className="w-full"
              />
              <span className="text-slate-400">-</span>
              <InputNumber
                min={0}
                placeholder="Max"
                value={filters.maxPrice === "" ? null : Number(filters.maxPrice)}
                onChange={(val) => updateFilter("maxPrice", val === null ? "" : val)}
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-slate-500">
              Rating
            </div>
            <div className="flex flex-col gap-1.5">
              {[4, 3, ""].map((r) => {
                const active = String(filters.minRating) === String(r);
                return (
                  <button
                    key={String(r)}
                    type="button"
                    onClick={() => updateFilter("minRating", r)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-xs cursor-pointer border transition-colors text-left ${
                      active
                        ? "border-[#F57224] bg-orange-50 dark:bg-orange-950/30 text-[#F57224] font-semibold"
                        : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {r ? (
                      <>
                        <Rate disabled value={Number(r)} className="text-xs text-amber-400" />
                        <span>&amp; Up</span>
                      </>
                    ) : (
                      <span>All Ratings</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Product Listing */}
        <div className="lg:col-span-9 space-y-4">
          {/* Lazada Top Sort Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="m-0 text-base md:text-lg font-bold capitalize text-slate-900 dark:text-slate-100">
                {category}
              </h1>
              <Tag color="orange" className="m-0">
                {pagination.total} items found
              </Tag>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort By:</span>
              <Select
                value={filters.sort}
                onChange={(val) => updateFilter("sort", val)}
                style={{ width: 185 }}
                options={[
                  { value: "default", label: "Best Match" },
                  { value: "newest", label: "Newest Arrivals" },
                  { value: "best_selling", label: "Best Selling" },
                  { value: "top_rated", label: "Top Rated" },
                  { value: "price_asc", label: "Price: Low to High" },
                  { value: "price_desc", label: "Price: High to Low" },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <SkeletonGrid count={PAGE_LIMIT} />
          ) : products.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 py-14">
              <Empty description="No products match your filters">
                <Button type="primary" onClick={resetFilters}>
                  Clear Filters
                </Button>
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

          {pagination.total > PAGE_LIMIT && (
            <div className="flex justify-center pt-4">
              <Pagination
                current={pagination.page}
                pageSize={PAGE_LIMIT}
                total={pagination.total}
                showSizeChanger={false}
                onChange={(page) =>
                  setFilters((prev) => ({ ...prev, page }))
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopCategory;
