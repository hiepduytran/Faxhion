import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "./ListProduct.css";
import cross_icon from "@/assets/admin/cross_icon.png";
import { productsApi } from "@/lib/api/products.api";
import { useShop } from "@/hooks/useShop";
import ConfirmModal from "@/components/common/ConfirmModal";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1";

const ListProduct = () => {
  const { refreshProducts } = useShop();
  const [allproducts, setAllProducts] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editing, setEditing] = useState(null);
  const [importing, setImporting] = useState(false);

  const fetchAllProducts = async () => {
    try {
      const products = await productsApi.list();
      setAllProducts(products || []);
    } catch (error) {
      toast.error(error.message || "Failed to load products");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await productsApi.remove(deleteTarget.id);
      toast.success("Product removed successfully");
      setDeleteTarget(null);
      await fetchAllProducts();
      await refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to remove product");
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await productsApi.update(editing.id, {
        name: editing.name,
        category: editing.category,
        old_price: Number(editing.old_price),
        new_price: Number(editing.new_price),
        description: editing.description,
        variants: editing.variants,
      });
      toast.success("Product & SKU variants updated!");
      setEditing(null);
      await fetchAllProducts();
      await refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to update product");
    }
  };

  const handleBulkCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        toast.error("CSV file has no data rows");
        return;
      }
      const items = lines.slice(1).map((line) => {
        const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
        const clean = (v) => String(v || "").replace(/^"|"$/g, "").trim();
        return {
          name: clean(cols[0]),
          category: clean(cols[1]) || "women",
          old_price: Number(clean(cols[2])) || 50,
          new_price: Number(clean(cols[3])) || 40,
          stock: Number(clean(cols[4])) || 50,
          image: clean(cols[5]) || "http://localhost:4000/images/product_1.png",
          description: clean(cols[6]) || "",
        };
      }).filter((it) => it.name);

      const res = await productsApi.bulkImport(items);
      toast.success(res.message || `Imported ${items.length} products`);
      await fetchAllProducts();
      await refreshProducts();
    } catch (error) {
      toast.error(error.message || "Bulk import failed");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    fetchAllProducts();
  }, []);

  return (
    <div className="list-product">
      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
        <h1 style={{ margin: 0 }}>All Products List ({allproducts.length})</h1>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <a
            href={`${API_BASE_URL}/products/import-template.csv`}
            className="admin-action-btn"
            style={{ textDecoration: "none", color: "#333" }}
          >
            Download CSV Template
          </a>
          <label className="admin-primary-btn" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            {importing ? "Importing..." : "Bulk Import CSV"}
            <input type="file" accept=".csv" hidden onChange={handleBulkCsvUpload} disabled={importing} />
          </label>
        </div>
      </div>

      <div className="listproduct-format-main">
        <p>Products</p>
        <p>Title</p>
        <p>Old Price</p>
        <p>New Price</p>
        <p>Category &amp; Stock</p>
        <p>Actions</p>
      </div>
      <div className="listproduct-allproducts">
        <hr />
        {allproducts.map((product) => (
          <div key={product.id}>
            <div className="listproduct-format-main listproduct-format">
              <img
                className="listproduct-product-icon"
                src={product.image}
                alt={product.name}
              />
              <p>{product.name}</p>
              <p>${product.old_price}</p>
              <p>${product.new_price}</p>
              <p>
                {product.category} (Stock: {product.stock ?? 0})
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() =>
                    setEditing({
                      ...product,
                      variants: Array.isArray(product.variants) ? [...product.variants] : [],
                    })
                  }
                >
                  Edit
                </button>
                <img
                  onClick={() => setDeleteTarget(product)}
                  className="listproduct-remove-icon"
                  src={cross_icon}
                  alt="Remove"
                />
              </div>
            </div>
            <hr />
          </div>
        ))}
      </div>

      {editing && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15,23,42,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "16px",
          }}
          onClick={() => setEditing(null)}
        >
          <div
            className="fx-card"
            style={{ maxWidth: "680px", width: "100%", maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginTop: 0 }}>Edit Product #{editing.id}</h2>
            <form onSubmit={handleSaveEdit} className="fx-form-stack">
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Product Name"
                required
              />
              <div className="fx-inline-grid">
                <input
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Category slug"
                />
                <input
                  type="number"
                  value={editing.old_price}
                  onChange={(e) => setEditing({ ...editing, old_price: e.target.value })}
                  placeholder="Old Price"
                />
                <input
                  type="number"
                  value={editing.new_price}
                  onChange={(e) => setEditing({ ...editing, new_price: e.target.value })}
                  placeholder="New Price"
                />
              </div>
              <textarea
                rows={2}
                value={editing.description || ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Description"
              />

              <h4 style={{ margin: "8px 0 4px" }}>SKU Variants ({editing.variants.length})</h4>
              <div style={{ display: "grid", gap: "6px", maxHeight: "200px", overflowY: "auto" }}>
                {editing.variants.map((v, idx) => (
                  <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 80px 90px", gap: "6px" }}>
                    <input
                      value={v.color}
                      onChange={(e) => {
                        const next = [...editing.variants];
                        next[idx] = { ...v, color: e.target.value };
                        setEditing({ ...editing, variants: next });
                      }}
                      placeholder="Color"
                    />
                    <input
                      value={v.size}
                      onChange={(e) => {
                        const next = [...editing.variants];
                        next[idx] = { ...v, size: e.target.value };
                        setEditing({ ...editing, variants: next });
                      }}
                      placeholder="Size"
                    />
                    <input
                      type="number"
                      min="0"
                      value={v.stock}
                      onChange={(e) => {
                        const next = [...editing.variants];
                        next[idx] = { ...v, stock: Number(e.target.value) };
                        setEditing({ ...editing, variants: next });
                      }}
                      placeholder="Stock"
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "12px" }}>
                <button type="button" className="admin-action-btn" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="fx-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Soft-delete "${deleteTarget?.name}"? Existing orders will remain intact.`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ListProduct;
