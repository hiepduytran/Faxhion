import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Tag, Empty, Spin, Avatar } from "antd";
import {
  ShopOutlined,
  MessageOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import Item from "@/components/shop/Item/Item";
import { shopsApi } from "@/lib/api/shops.api";
import { useAuth } from "@/hooks/useAuth";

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

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  if (!data?.shop) {
    return (
      <div className="lazada-container py-16">
        <div className="bg-white dark:bg-slate-900 rounded-md p-12 border border-slate-200 dark:border-slate-800">
          <Empty description="Shop not found" />
        </div>
      </div>
    );
  }

  const { shop, products } = data;

  const handleChatWithShop = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    const roomId = `shop_${shop.id}_user_${user.id}`;
    navigate(
      `/chat?room=${encodeURIComponent(roomId)}&shopId=${shop.id}&shopName=${encodeURIComponent(shop.name)}`
    );
  };

  return (
    <div className="lazada-container py-6 space-y-5">
      {/* Lazada Shop Banner */}
      <div className="rounded-md overflow-hidden bg-gradient-to-r from-[#0F146D] to-[#1E28A0] text-white shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            size={68}
            icon={<ShopOutlined />}
            className="bg-[#F57224] text-2xl shrink-0"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="m-0 text-xl md:text-2xl font-extrabold text-white">
                {shop.name}
              </h1>
              <Tag
                color="#E91E63"
                icon={<CheckCircleOutlined />}
                className="border-0 font-bold"
              >
                Verified Shop
              </Tag>
            </div>
            <p className="m-0 mt-1 text-sm text-white/80 max-w-xl">
              {shop.description || "Official Marketplace Store on Faxhion"}
            </p>
            <div className="text-xs text-white/70 mt-1">
              Owner: {shop.ownerName} · {products.length} Products
            </div>
          </div>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<MessageOutlined />}
          onClick={handleChatWithShop}
          className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-bold"
        >
          Chat Now
        </Button>
      </div>

      {/* Shop Products */}
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-4 md:p-5">
        <h2 className="m-0 mb-4 text-base font-bold text-slate-900 dark:text-slate-100">
          All Shop Products ({products.length})
        </h2>
        {products.length === 0 ? (
          <Empty description="This shop has no products listed yet." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
            {products.map((item) => (
              <Item
                key={item.id}
                id={item.id}
                name={item.name}
                image={item.image}
                new_price={item.new_price}
                old_price={item.old_price}
                avgRating={item.avgRating}
                soldCount={item.soldCount}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopStorefront;
