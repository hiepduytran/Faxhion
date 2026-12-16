import { useEffect, useState, useContext } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
import { flashSalesApi } from "@/lib/api/flash-sales.api";
import { ShopContext } from "@/context/ShopContext";

const FlashSaleManagement = () => {
  const { all_product } = useContext(ShopContext);
  const [sales, setSales] = useState([]);
  const [title, setTitle] = useState("Weekend Mega Flash Sale");
  const [hours, setHours] = useState(24);
  const [productId, setProductId] = useState(all_product[0]?.id || 1);
  const [salePrice, setSalePrice] = useState(29);
  const [stockLimit, setStockLimit] = useState(20);

  const loadSales = async () => {
    try {
      const list = await flashSalesApi.listAdmin();
      setSales(list);
    } catch (error) {
      toast.error(error.message || "Failed to load flash sales");
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const startsAt = new Date();
    const endsAt = new Date(Date.now() + Number(hours) * 3600 * 1000);
    try {
      await flashSalesApi.create({
        title,
        startsAt,
        endsAt,
        items: [
          {
            productId: Number(productId),
            salePrice: Number(salePrice),
            stockLimit: Number(stockLimit),
            maxPerUser: 2,
          },
        ],
      });
      toast.success("Flash sale created!");
      await loadSales();
    } catch (error) {
      toast.error(error.message || "Failed to create flash sale");
    }
  };

  const handleToggle = async (sale) => {
    await flashSalesApi.toggle(sale.id, !sale.isActive);
    toast.success("Flash sale updated");
    await loadSales();
  };

  const handleDelete = async (id) => {
    await flashSalesApi.remove(id);
    toast.success("Flash sale deleted");
    await loadSales();
  };

  return (
    <div className="admin-panel-card">
      <h1>Flash Sale Campaigns</h1>
      <form className="admin-inline-form" onSubmit={handleCreate}>
        <label>
          Campaign Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Duration (Hours)
          <input type="number" min="1" value={hours} onChange={(e) => setHours(e.target.value)} required />
        </label>
        <label>
          Featured Product
          <select value={productId} onChange={(e) => setProductId(e.target.value)}>
            {all_product.slice(0, 20).map((p) => (
              <option key={p.id} value={p.id}>
                #{p.id} {p.name} (${p.new_price})
              </option>
            ))}
          </select>
        </label>
        <label>
          Flash Price ($)
          <input type="number" min="1" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} required />
        </label>
        <label>
          Slot Limit
          <input type="number" min="1" value={stockLimit} onChange={(e) => setStockLimit(e.target.value)} required />
        </label>
        <button type="submit" className="admin-primary-btn">
          Launch Flash Sale
        </button>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Items</th>
            <th>Ends At</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((s) => (
            <tr key={s.id}>
              <td><strong>{s.title}</strong></td>
              <td>{s.items?.length || 0} products</td>
              <td>{new Date(s.endsAt).toLocaleString()}</td>
              <td>
                <span className={`admin-badge ${s.isActive ? "active" : "inactive"}`}>
                  {s.isActive ? "Active" : "Paused"}
                </span>
              </td>
              <td>
                <button type="button" className="admin-action-btn" onClick={() => handleToggle(s)}>
                  {s.isActive ? "Pause" : "Activate"}
                </button>
                <button type="button" className="admin-action-btn danger" onClick={() => handleDelete(s.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FlashSaleManagement;
