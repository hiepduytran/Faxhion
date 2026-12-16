import { useEffect, useState, useContext } from "react";
import toast from "react-hot-toast";
import "./CategoryManagement.css";
import { categoriesApi } from "@/lib/api/categories.api";
import { ShopContext } from "@/context/ShopContext";

const defaultForm = {
  name: "",
  slug: "",
  description: "",
  sortOrder: 0,
};

const CategoryManagement = () => {
  const { refreshCategories } = useContext(ShopContext);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = async () => {
    try {
      const list = await categoriesApi.listAllAdmin();
      setCategories(list);
    } catch (error) {
      toast.error(error.message || "Failed to load categories");
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    setSubmitting(true);
    try {
      await categoriesApi.create({
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        description: form.description.trim(),
        sortOrder: Number(form.sortOrder) || 0,
      });
      toast.success("Category created successfully");
      setForm(defaultForm);
      await loadCategories();
      await refreshCategories();
    } catch (error) {
      toast.error(error.message || "Failed to create category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await categoriesApi.update(cat.id, { isActive: !cat.isActive });
      toast.success("Category status updated");
      await loadCategories();
      await refreshCategories();
    } catch (error) {
      toast.error(error.message || "Failed to update category");
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await categoriesApi.remove(id);
      toast.success(res.message || "Category removed");
      await loadCategories();
      await refreshCategories();
    } catch (error) {
      toast.error(error.message || "Failed to delete category");
    }
  };

  return (
    <div className="admin-panel-card">
      <h1>Category Management</h1>
      <form className="admin-inline-form" onSubmit={handleCreate}>
        <label>
          Name
          <input
            type="text"
            placeholder="e.g. Accessories"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </label>
        <label>
          Slug (optional)
          <input
            type="text"
            placeholder="e.g. accessories"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
        </label>
        <label>
          Description
          <input
            type="text"
            placeholder="Short description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label>
          Sort Order
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
          />
        </label>
        <button className="admin-primary-btn" type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Category"}
        </button>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Description</th>
            <th>Order</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <tr key={cat.id}>
              <td>{cat.name}</td>
              <td><code>{cat.slug}</code></td>
              <td>{cat.description || "-"}</td>
              <td>{cat.sortOrder}</td>
              <td>
                <span className={`admin-badge ${cat.isActive ? "active" : "inactive"}`}>
                  {cat.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => handleToggleActive(cat)}
                >
                  {cat.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  className="admin-action-btn danger"
                  onClick={() => handleDelete(cat.id)}
                >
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

export default CategoryManagement;
