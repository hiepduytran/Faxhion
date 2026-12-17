import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Progress, Tag } from "antd";
import { ThunderboltFilled } from "@ant-design/icons";
import { flashSalesApi } from "@/lib/api/flash-sales.api";
import { useI18n } from "@/hooks/useI18n";

function getCountdownParts(endsAt) {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  return {
    h: String(Math.floor(diff / 3600000)).padStart(2, "0"),
    m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0"),
    s: String(Math.floor((diff % 60000) / 1000)).padStart(2, "0"),
  };
}

const FlashSaleSection = () => {
  const { formatPrice } = useI18n();
  const [sale, setSale] = useState(null);
  const [parts, setParts] = useState({ h: "00", m: "00", s: "00" });

  useEffect(() => {
    flashSalesApi
      .listActive()
      .then((list) => {
        if (list.length > 0) {
          setSale(list[0]);
          setParts(getCountdownParts(list[0].endsAt));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!sale) return undefined;
    const timer = setInterval(() => {
      setParts(getCountdownParts(sale.endsAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [sale]);

  if (!sale || !sale.items?.length) return null;

  return (
    <section className="lazada-container mt-8">
      <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-900">
        {/* Lazada Flash Sale Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-3.5 dark:border-gray-800">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-lg font-extrabold text-lazada-orange">
              <ThunderboltFilled /> Flash Sale
            </span>
            <span className="text-xs font-medium text-gray-500">
              On Sale Now — Ending in
            </span>
            <div className="flex items-center gap-1 font-mono text-sm font-bold">
              <span className="rounded bg-[#D32F2F] px-2 py-1 text-white">
                {parts.h}
              </span>
              <span className="text-[#D32F2F]">:</span>
              <span className="rounded bg-[#D32F2F] px-2 py-1 text-white">
                {parts.m}
              </span>
              <span className="text-[#D32F2F]">:</span>
              <span className="rounded bg-[#D32F2F] px-2 py-1 text-white">
                {parts.s}
              </span>
            </div>
          </div>

          <Link to="/women">
            <Button
              size="small"
              className="!border-lazada-orange !text-lazada-orange hover:!bg-lazada-orange hover:!text-white"
            >
              SHOP ALL PRODUCTS
            </Button>
          </Link>
        </div>

        {/* Flash Sale Product Grid */}
        <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4">
          {sale.items.map((item) => {
            const pct = Math.min(
              100,
              Math.round((item.soldCount / item.stockLimit) * 100)
            );
            const disc = Math.round(
              ((item.product.new_price - item.salePrice) /
                item.product.new_price) *
                100
            );
            return (
              <Link
                key={item.productId}
                to={`/product/${item.productId}`}
                className="group flex flex-col overflow-hidden rounded-lg border border-gray-100 bg-white p-2.5 transition hover:border-lazada-orange hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="relative aspect-square overflow-hidden rounded-md bg-gray-100">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {disc > 0 && (
                    <Tag
                      color="#D32F2F"
                      className="!absolute !right-2 !top-2 !m-0 !border-0 !font-bold"
                    >
                      -{disc}%
                    </Tag>
                  )}
                </div>

                <div className="mt-2.5 flex-1">
                  <div className="line-clamp-2 text-[13px] font-medium text-gray-800 dark:text-gray-100">
                    {item.product.name}
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-base font-bold text-lazada-orange">
                      {formatPrice(item.salePrice)}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {formatPrice(item.product.new_price)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <Progress
                      percent={pct}
                      showInfo={false}
                      strokeColor="#F57224"
                      trailColor="#FFE0CC"
                      size="small"
                    />
                    <div className="text-[11px] font-medium text-gray-500">
                      Sold {item.soldCount}/{item.stockLimit}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FlashSaleSection;
