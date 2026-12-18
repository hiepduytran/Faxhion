import { useState } from "react";
import toast from "react-hot-toast";
import { Card, Input, InputNumber, Select, Button } from "antd";
import { PlusOutlined, CloudUploadOutlined } from "@ant-design/icons";
import uploadArea from "@/assets/admin/upload_area.svg";
import { uploadsApi } from "@/lib/api/uploads.api";
import { productsApi } from "@/lib/api/products.api";
import { useShop } from "@/hooks/useShop";

const defaultProductDetails = {
  name: "",
  image: "",
  category: "women",
  new_price: "",
  old_price: "",
  stock: 100,
  description: "",
};

const AddProduct = () => {
  const { refreshProducts, categories } = useShop();
  const [image, setImage] = useState(null);
  const [productDetails, setProductDetails] = useState(defaultProductDetails);
  const [submitting, setSubmitting] = useState(false);

  const addProduct = async (e) => {
    e.preventDefault();
    if (!image) {
      toast.error("Please select a product image");
      return;
    }

    setSubmitting(true);
    try {
      const uploadRes = await uploadsApi.uploadProductImage(image);
      if (!uploadRes.success) {
        toast.error("Failed to upload image");
        return;
      }

      const payload = {
        ...productDetails,
        image: uploadRes.image_url,
        old_price: Number(productDetails.old_price),
        new_price: Number(productDetails.new_price),
        stock: Number(productDetails.stock ?? 100),
      };

      const res = await productsApi.create(payload);
      if (res.success) {
        toast.success("Product added successfully");
        setProductDetails(defaultProductDetails);
        setImage(null);
        await refreshProducts();
      }
    } catch (error) {
      toast.error(error.message || "Failed to add product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title="Add New Product" className="max-w-3xl shadow-sm">
      <form onSubmit={addProduct} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Product Title *
          </label>
          <Input
            size="large"
            value={productDetails.name}
            onChange={(e) =>
              setProductDetails({ ...productDetails, name: e.target.value })
            }
            placeholder="e.g. Classic Tailored Blazer"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Original Price ($) *
            </label>
            <InputNumber
              size="large"
              className="w-full"
              min={0}
              value={productDetails.old_price === "" ? null : Number(productDetails.old_price)}
              onChange={(v) =>
                setProductDetails({
                  ...productDetails,
                  old_price: v === null ? "" : String(v),
                })
              }
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Offer Price ($) *
            </label>
            <InputNumber
              size="large"
              className="w-full"
              min={0}
              value={productDetails.new_price === "" ? null : Number(productDetails.new_price)}
              onChange={(v) =>
                setProductDetails({
                  ...productDetails,
                  new_price: v === null ? "" : String(v),
                })
              }
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Stock Quantity
            </label>
            <InputNumber
              size="large"
              className="w-full"
              min={0}
              value={productDetails.stock}
              onChange={(v) =>
                setProductDetails({ ...productDetails, stock: v ?? 100 })
              }
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Category
          </label>
          <Select
            size="large"
            className="w-full"
            value={productDetails.category}
            onChange={(val) =>
              setProductDetails({ ...productDetails, category: val })
            }
            options={
              categories.length > 0
                ? categories.map((cat) => ({
                    value: cat.slug,
                    label: cat.name,
                  }))
                : [
                    { value: "women", label: "Women" },
                    { value: "men", label: "Men" },
                    { value: "kid", label: "Kid" },
                  ]
            }
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Description
          </label>
          <Input.TextArea
            rows={4}
            value={productDetails.description}
            onChange={(e) =>
              setProductDetails({
                ...productDetails,
                description: e.target.value,
              })
            }
            placeholder="Describe material, fit, and care instructions..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-2">
            Product Image *
          </label>
          <label
            htmlFor="admin-add-file-input"
            className="inline-flex flex-col items-center justify-center w-40 h-40 rounded-md border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#F57224] cursor-pointer overflow-hidden bg-slate-50 dark:bg-slate-800/50"
          >
            {image ? (
              <img
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-3 text-slate-400">
                <img src={uploadArea} alt="Upload" className="w-12 mx-auto mb-2 opacity-70" />
                <div className="text-xs flex items-center justify-center gap-1">
                  <CloudUploadOutlined /> Click to upload
                </div>
              </div>
            )}
          </label>
          <input
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            type="file"
            id="admin-add-file-input"
            accept="image/*"
            className="hidden"
          />
        </div>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          loading={submitting}
          icon={<PlusOutlined />}
          className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-bold px-8"
        >
          Add Product
        </Button>
      </form>
    </Card>
  );
};

export default AddProduct;
