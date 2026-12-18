import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Input, InputNumber, Button, Table, Tag, Space } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { categoriesApi } from "@/lib/api/categories.api";
import { useShop } from "@/hooks/useShop";

const defaultForm = {
  name: "",
  slug: "",
  description: "",
  sortOrder: 0,
};

const CategoryManagement = () => {
  const { refreshCategories } = useShop();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = async () => {
    try {
      const list = await categoriesApi.listAllAdmin();
      setCategories(list || []);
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
    <div className="space-y-5">
      <Card title="Add New Category" size="small" className="shadow-sm">
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <Input
            placeholder="Name (e.g. Accessories) *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            placeholder="Slug (optional)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <Input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <InputNumber
            className="w-full"
            placeholder="Sort Order"
            value={form.sortOrder}
            onChange={(v) => setForm({ ...form, sortOrder: v ?? 0 })}
          />
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            icon={<PlusOutlined />}
            className="bg-[#F57224] hover:bg-[#D85B12] border-0"
          >
            Add Category
          </Button>
        </form>
      </Card>

      <Card title={`Categories (${categories.length})`} className="shadow-sm">
        <Table
          rowKey="id"
          dataSource={categories}
          scroll={{ x: 640 }}
          columns={[
            { title: "Name", dataIndex: "name", render: (v) => <strong>{v}</strong> },
            { title: "Slug", dataIndex: "slug", render: (s) => <Tag>{s}</Tag> },
            { title: "Description", dataIndex: "description", render: (d) => d || "—" },
            { title: "Order", dataIndex: "sortOrder" },
            {
              title: "Status",
              dataIndex: "isActive",
              render: (a) => <Tag color={a ? "green" : "default"}>{a ? "Active" : "Inactive"}</Tag>,
            },
            {
              title: "Actions",
              render: (_, cat) => (
                <Space>
                  <Button size="small" onClick={() => handleToggleActive(cat)}>
                    {cat.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button size="small" danger onClick={() => handleDelete(cat.id)}>
                    Delete
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default CategoryManagement;
