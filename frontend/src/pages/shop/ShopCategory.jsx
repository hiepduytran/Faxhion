import { useState, useEffect, useCallback } from "react";
import "./CSS/ShopCategory.css";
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
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  return (
    <div className="shop-category">
      <img className="shopcategory-banner" src={banner} alt={category} />

      <div
        className="shopcategory-indexSort"
        style={{ flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}
      >
        <p>
          <span>
            Showing {products.length} of {pagination.total}
          </span>{" "}
          products (Page {pagination.page}/{pagination.totalPages})
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Filter by name..."
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "20px", border: "1px solid #ccc" }}
          />
          <input
            type="number"
            placeholder="Min $"
            value={filters.minPrice}
            onChange={(e) => updateFilter("minPrice", e.target.value)}
            style={{ width: "85px", padding: "8px 10px", borderRadius: "20px", border: "1px solid #ccc" }}
          />
          <input
            type="number"
            placeholder="Max $"
            value={filters.maxPrice}
            onChange={(e) => updateFilter("maxPrice", e.target.value)}
            style={{ width: "85px", padding: "8px 10px", borderRadius: "20px", border: "1px solid #ccc" }}
          />
          <select
            value={filters.minRating}
            onChange={(e) => updateFilter("minRating", e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "20px", border: "1px solid #ccc" }}
          >
            <option value="">All Ratings</option>
            <option value="4">4★ &amp; up</option>
            <option value="3">3★ &amp; up</option>
          </select>
          <select
            value={filters.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "20px", border: "1px solid #ccc" }}
          >
            <option value="default">Sort: Featured</option>
            <option value="newest">Newest</option>
            <option value="best_selling">Best Selling</option>
            <option value="top_rated">Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonGrid count={PAGE_LIMIT} />
      ) : products.length === 0 ? (
        <p style={{ textAlign: "center", padding: "40px" }}>
          No products match your filters.
        </p>
      ) : (
        <div className="shopcategory-products">
          {products.map((item) => (
            <Item
              key={item.id}
              id={item.id}
              name={item.name}
              image={item.image}
              new_price={item.new_price}
              old_price={item.old_price}
            />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "12px",
            margin: "40px 0",
          }}
        >
          <button
            disabled={pagination.page <= 1}
            onClick={() =>
              setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
            }
            style={{
              padding: "10px 20px",
              borderRadius: "24px",
              border: "1px solid #ccc",
              cursor: pagination.page <= 1 ? "not-allowed" : "pointer",
            }}
          >
            Previous
          </button>
          <span style={{ alignSelf: "center" }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                page: Math.min(pagination.totalPages, prev.page + 1),
              }))
            }
            style={{
              padding: "10px 20px",
              borderRadius: "24px",
              border: "1px solid #ccc",
              cursor: pagination.page >= pagination.totalPages ? "not-allowed" : "pointer",
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ShopCategory;
