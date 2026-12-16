import { useState, useContext } from "react";
import toast from "react-hot-toast";
import "./AddProduct.css";
import uploadArea from "@/assets/admin/upload_area.svg";
import { uploadsApi } from "@/lib/api/uploads.api";
import { productsApi } from "@/lib/api/products.api";
import { ShopContext } from "@/context/ShopContext";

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
  const { refreshProducts, categories } = useContext(ShopContext);
  const [image, setImage] = useState(null);
  const [productDetails, setProductDetails] = useState(defaultProductDetails);
  const [submitting, setSubmitting] = useState(false);

  const imgHandler = (e) => {
    setImage(e.target.files[0] || null);
  };

  const changeHandler = (e) => {
    setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
  };

  const addProduct = async () => {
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
    <div className="add-product">
      <div className="addproduct-itemfield">
        <p>Product Title</p>
        <input
          value={productDetails.name}
          onChange={changeHandler}
          type="text"
          name="name"
          placeholder="Type here"
        />
      </div>
      <div className="addproduct-price">
        <div className="addproduct-itemfield">
          <p>Price</p>
          <input
            value={productDetails.old_price}
            onChange={changeHandler}
            type="number"
            name="old_price"
            placeholder="Type here"
          />
        </div>
        <div className="addproduct-itemfield">
          <p>Offer Price</p>
          <input
            value={productDetails.new_price}
            onChange={changeHandler}
            type="number"
            name="new_price"
            placeholder="Type here"
          />
        </div>
      </div>
      <div className="addproduct-itemfield">
        <p>Description</p>
        <textarea
          value={productDetails.description}
          onChange={changeHandler}
          name="description"
          placeholder="Type here"
        />
      </div>
      <div className="addproduct-itemfield">
        <p>Stock Quantity</p>
        <input
          value={productDetails.stock}
          onChange={changeHandler}
          type="number"
          min="0"
          name="stock"
          placeholder="100"
        />
      </div>
      <div className="addproduct-itemfield">
        <p>Product Category</p>
        <select
          value={productDetails.category}
          onChange={changeHandler}
          name="category"
          className="add-product-selector"
        >
          {categories.length > 0 ? (
            categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))
          ) : (
            <>
              <option value="women">Women</option>
              <option value="men">Men</option>
              <option value="kid">Kid</option>
            </>
          )}
        </select>
      </div>
      <div className="addproduct-itemfield">
        <label htmlFor="file-input">
          <img
            src={image ? URL.createObjectURL(image) : uploadArea}
            className="addproduct-thumnail-img"
            alt="Upload product"
          />
        </label>
        <input
          onChange={imgHandler}
          type="file"
          name="image"
          id="file-input"
          accept="image/*"
          hidden
        />
      </div>
      <button
        onClick={addProduct}
        disabled={submitting}
        className="addproduct-btn"
      >
        {submitting ? "ADDING..." : "ADD"}
      </button>
    </div>
  );
};

export default AddProduct;
