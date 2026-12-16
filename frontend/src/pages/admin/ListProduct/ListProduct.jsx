import { useEffect, useState, useContext } from "react";
import toast from "react-hot-toast";
import "./ListProduct.css";
import cross_icon from "@/assets/admin/cross_icon.png";
import { productsApi } from "@/lib/api/products.api";
import { ShopContext } from "@/context/ShopContext";

const ListProduct = () => {
  const { refreshProducts } = useContext(ShopContext);
  const [allproducts, setAllProducts] = useState([]);

  const fetchAllProducts = async () => {
    try {
      const products = await productsApi.list();
      setAllProducts(products || []);
    } catch (error) {
      toast.error(error.message || "Failed to load products");
    }
  };

  const removeProduct = async (id) => {
    try {
      await productsApi.remove(id);
      toast.success("Product removed successfully");
      await fetchAllProducts();
      await refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to remove product");
    }
  };

  useEffect(() => {
    fetchAllProducts();
  }, []);

  return (
    <div className="list-product">
      <h1>All Products List</h1>
      <div className="listproduct-format-main">
        <p>Products</p>
        <p>Title</p>
        <p>Old Price</p>
        <p>New Price</p>
        <p>Category</p>
        <p>Remove</p>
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
              <p>{product.old_price}</p>
              <p>{product.new_price}</p>
              <p>
                {product.category} (Stock: {product.stock ?? 0})
              </p>
              <img
                onClick={() => removeProduct(product.id)}
                className="listproduct-remove-icon"
                src={cross_icon}
                alt="Remove"
              />
            </div>
            <hr />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListProduct;
