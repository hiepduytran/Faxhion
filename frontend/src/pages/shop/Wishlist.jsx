import { useEffect, useState } from "react";
import Item from "@/components/shop/Item/Item";
import { usersApi } from "@/lib/api/users.api";

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi
      .getWishlist()
      .then((res) => setProducts(res.products || []))
      .catch((err) => console.error("Failed to fetch wishlist:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: "1200px", margin: "40px auto", padding: "0 20px" }}>
      <h1 style={{ marginBottom: "24px" }}>My Wishlist ({products.length})</h1>
      {loading ? (
        <p>Loading wishlist...</p>
      ) : products.length === 0 ? (
        <p>Your wishlist is empty. Click the heart icon on any product to save it here.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "24px",
          }}
        >
          {products.map((item) => (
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
      )}
    </div>
  );
};

export default Wishlist;
