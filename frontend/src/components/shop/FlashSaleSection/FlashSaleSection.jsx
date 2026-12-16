import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { flashSalesApi } from "@/lib/api/flash-sales.api";

function formatCountdown(endsAt) {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const FlashSaleSection = () => {
  const [sale, setSale] = useState(null);
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    flashSalesApi
      .listActive()
      .then((list) => {
        if (list.length > 0) {
          setSale(list[0]);
          setCountdown(formatCountdown(list[0].endsAt));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!sale) return undefined;
    const timer = setInterval(() => {
      setCountdown(formatCountdown(sale.endsAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [sale]);

  if (!sale || !sale.items?.length) return null;

  return (
    <section
      style={{
        maxWidth: "1200px",
        margin: "40px auto",
        padding: "24px",
        borderRadius: "12px",
        background: "linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)",
        border: "1px solid #fecdd3",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div>
          <span
            style={{
              background: "#e11d48",
              color: "#fff",
              padding: "4px 10px",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: 700,
              marginRight: "10px",
            }}
          >
            ⚡ FLASH SALE
          </span>
          <strong style={{ fontSize: "22px", color: "#881337" }}>{sale.title}</strong>
        </div>
        <div
          style={{
            background: "#111827",
            color: "#fff",
            padding: "8px 16px",
            borderRadius: "8px",
            fontFamily: "monospace",
            fontSize: "16px",
            fontWeight: 700,
          }}
        >
          Ends in {countdown}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
          gap: "18px",
        }}
      >
        {sale.items.map((item) => {
          const pct = Math.min(100, Math.round((item.soldCount / item.stockLimit) * 100));
          return (
            <Link
              key={item.productId}
              to={`/product/${item.productId}`}
              style={{
                textDecoration: "none",
                color: "inherit",
                background: "#fff",
                borderRadius: "10px",
                padding: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "8px" }}
              />
              <div style={{ fontWeight: 600, fontSize: "14px" }}>{item.product.name}</div>
              <div style={{ display: "flex", gap: "10px", alignItems: "baseline" }}>
                <span style={{ color: "#e11d48", fontWeight: 700, fontSize: "18px" }}>
                  ${item.salePrice}
                </span>
                <span style={{ textDecoration: "line-through", color: "#9ca3af", fontSize: "13px" }}>
                  ${item.product.new_price}
                </span>
              </div>
              <div
                style={{
                  height: "8px",
                  background: "#fecdd3",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div style={{ width: `${pct}%`, height: "100%", background: "#e11d48" }} />
              </div>
              <small style={{ color: "#9f1239" }}>
                Sold {item.soldCount}/{item.stockLimit}
              </small>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default FlashSaleSection;
