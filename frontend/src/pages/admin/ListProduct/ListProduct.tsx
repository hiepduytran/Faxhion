import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Table, Button, Tag, Modal, Input, InputNumber, Space } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { productsApi } from "@/lib/api/products.api";
import { useShop } from "@/hooks/useShop";
import ConfirmModal from "@/components/common/ConfirmModal";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1";

const ListProduct = () => {
  const { refreshProducts } = useShop();
  const [allproducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editing, setEditing] = useState(null);
  const [importing, setImporting] = useState(false);

  const fetchAllProducts = async () => {
    setLoading(true);
    try {
      const products = await productsApi.list();
      setAllProducts(products || []);
    } catch (error) {
      toast.error(error.message || "Failed to load products");
    } finally {
      setLoading(false);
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

  const handleSaveEdit = async () => {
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
      const items = lines
        .slice(1)
        .map((line) => {
          const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
          const clean = (v) => String(v || "").replace(/^"|"$/g, "").trim();
          return {
            name: clean(cols[0]),
            category: clean(cols[1]) || "women",
            old_price: Number(clean(cols[2])) || 50,
            new_price: Number(clean(cols[3])) || 40,
            stock: Number(clean(cols[4])) || 50,
            image:
              clean(cols[5]) ||
              "https://res.cloudinary.com/cbt80w6d/image/upload/v1797602545/faxhion/seed/products/prod_1.png",
            description: clean(cols[6]) || "",
          };
        })
        .filter((it) => it.name);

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

  const columns = [
    {
      title: "Product",
      dataIndex: "name",
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.image}
            alt={name}
            className="w-11 h-11 rounded object-cover border border-slate-200 shrink-0"
          />
          <span className="font-medium">{name}</span>
        </div>
      ),
    },
    {
      title: "Old Price",
      dataIndex: "old_price",
      render: (v) => <span className="text-slate-400 line-through">${v}</span>,
    },
    {
      title: "New Price",
      dataIndex: "new_price",
      render: (v) => <strong className="text-[#F57224]">${v}</strong>,
    },
    {
      title: "Category",
      dataIndex: "category",
      render: (c) => <Tag className="capitalize">{c}</Tag>,
    },
    {
      title: "Stock",
      dataIndex: "stock",
      render: (s) => (
        <Tag color={(s ?? 0) <= 15 ? "red" : "green"}>{s ?? 0}</Tag>
      ),
    },
    {
      title: "Actions",
      render: (_, product) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() =>
              setEditing({
                ...product,
                variants: Array.isArray(product.variants)
                  ? [...product.variants]
                  : [],
              })
            }
          >
            Edit
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => setDeleteTarget(product)}
          />
        </Space>
      ),
    },
  ];

  return (
    <Card
      title={`All Products (${allproducts.length})`}
      className="shadow-sm"
      extra={
        <Space wrap>
          <a href={`${API_BASE_URL}/products/import-template.csv`}>
            <Button icon={<DownloadOutlined />}>CSV Template</Button>
          </a>
          <label className="inline-block">
            <Button
              type="primary"
              icon={<UploadOutlined />}
              loading={importing}
              className="bg-[#F57224] hover:bg-[#D85B12] border-0 pointer-events-none"
            >
              Bulk Import CSV
            </Button>
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleBulkCsvUpload}
              disabled={importing}
            />
          </label>
        </Space>
      }
    >
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={allproducts}
        scroll={{ x: 720 }}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editing ? `Edit Product #${editing.id}` : "Edit Product"}
        open={Boolean(editing)}
        onCancel={() => setEditing(null)}
        onOk={handleSaveEdit}
        okText="Save Changes"
        width={680}
      >
        {editing && (
          <div className="space-y-3 pt-2">
            <Input
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Product Name"
            />
            <div className="grid grid-cols-3 gap-3">
              <Input
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                placeholder="Category"
              />
              <InputNumber
                className="w-full"
                value={Number(editing.old_price)}
                onChange={(v) => setEditing({ ...editing, old_price: v ?? 0 })}
                placeholder="Old Price"
              />
              <InputNumber
                className="w-full"
                value={Number(editing.new_price)}
                onChange={(v) => setEditing({ ...editing, new_price: v ?? 0 })}
                placeholder="New Price"
              />
            </div>
            <Input.TextArea
              rows={2}
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              placeholder="Description"
            />

            <div className="text-xs font-bold uppercase text-slate-500 pt-2">
              SKU Variants ({editing.variants.length})
            </div>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {editing.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <Input
                    value={v.color}
                    onChange={(e) => {
                      const next = [...editing.variants];
                      next[idx] = { ...v, color: e.target.value };
                      setEditing({ ...editing, variants: next });
                    }}
                    placeholder="Color"
                  />
                  <Input
                    value={v.size}
                    onChange={(e) => {
                      const next = [...editing.variants];
                      next[idx] = { ...v, size: e.target.value };
                      setEditing({ ...editing, variants: next });
                    }}
                    placeholder="Size"
                  />
                  <InputNumber
                    className="w-full"
                    min={0}
                    value={v.stock}
                    onChange={(val) => {
                      const next = [...editing.variants];
                      next[idx] = { ...v, stock: Number(val || 0) };
                      setEditing({ ...editing, variants: next });
                    }}
                    placeholder="Stock"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Soft-delete "${deleteTarget?.name}"? Existing orders will remain intact.`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Card>
  );
};

export default ListProduct;
