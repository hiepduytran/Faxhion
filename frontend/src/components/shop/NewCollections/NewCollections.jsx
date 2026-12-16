import { useState, useEffect } from "react";
import "./NewCollections.css";
import Item from "@/components/shop/Item/Item";
import { productsApi } from "@/lib/api/products.api";

const NewCollections = ({ forwardRef }) => {
  const [new_collections, setNewCollections] = useState([]);

  useEffect(() => {
    productsApi
      .getNewCollection()
      .then((data) => setNewCollections(data || []))
      .catch((error) => console.error("Error fetching new collection:", error));
  }, []);

  return (
    <div className="new-collections" ref={forwardRef}>
      <h1>NEW COLLECTIONS</h1>
      <hr />
      <div className="collections">
        {new_collections.map((item) => (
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

export default NewCollections;
