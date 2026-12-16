import { useState, useEffect } from "react";
import "./RelatedProducts.css";
import Item from "@/components/shop/Item/Item";
import { productsApi } from "@/lib/api/products.api";

const RelatedProducts = () => {
  const [relatedProduct, setRelatedProduct] = useState([]);

  useEffect(() => {
    productsApi
      .getPopularInWomen()
      .then((data) => setRelatedProduct(data || []))
      .catch((error) => console.error("Error fetching related products:", error));
  }, []);

  return (
    <div className="relatedproducts">
      <h1>Related Products</h1>
      <hr />
      <div className="relatedproducts-item">
        {relatedProduct.map((item) => (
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
    </div>
  );
};

export default RelatedProducts;
