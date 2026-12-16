import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Item from "@/components/shop/Item/Item";
import { shopsApi } from "@/lib/api/shops.api";
import { useAuth } from "@/context/AuthContext";

const ShopStorefront = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    shopsApi
      .getStorefront(slug)
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Loading shop...</div>;
  if (!data?.shop) return <div style={{ padding: "40px", textAlign: "center" }}>Shop not found.</div>;

  const { shop, products } = data;

  const handleChatWithShop = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    const roomId = `shop_${shop.id}_user_${user.id}`;
    navigate(`/chat?room=${encodeURIComponent(roomId)}&shopId=${shop.id}&shopName=${encodeURIComponent(shop.name)}`);
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "32px auto", padding: "0 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          padding: "24px",
          borderRadius: "12px",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          marginBottom: "28px",
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>{shop.name}</h1>
          <p style={{ color: "#475569", marginTop: "6px" }}>{shop.description}</p>
          <small style={{ color: "#64748b" }}>
            Owner: {shop.ownerName} • {products.length} products
          </small>
        </div>
        <button
          type="button"
          onClick={handleChatWithShop}
          style={{
            padding: "10px 20px",
            background: "#6079ff",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          💬 Chat with Shop
        </button>
      </div>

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
    </div>
  );
};

export default ShopStorefront;
