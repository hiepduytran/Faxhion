import { useState, useEffect } from "react";
import "./Popular.css";
import Item from "@/components/shop/Item/Item";
import { productsApi } from "@/lib/api/products.api";

const Popular = () => {
  const [popularProduct, setPopularProduct] = useState([]);

  useEffect(() => {
    productsApi
      .getPopularInWomen()
      .then((data) => setPopularProduct(data || []))
      .catch((error) => console.error("Error fetching popular products:", error));
  }, []);

  return (
    <div className="popular">
      <h1>POPULAR IN WOMEN</h1>
      <hr />
      <div className="popular-item">
        {popularProduct.map((item) => (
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

export default Popular;
