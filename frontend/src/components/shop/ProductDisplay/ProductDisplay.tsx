import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Button, Rate, Tag, Divider, Tooltip } from "antd";
import {
  HeartOutlined,
  HeartFilled,
  ShoppingCartOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
  CarOutlined,
  UndoOutlined,
  ShopOutlined,
  MessageOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/hooks/useI18n";

const ProductDisplay = ({ product, reviews, totalReviews }) => {
  const navigate = useNavigate();
  const { handleAddToCart, wishlistIds, toggleWishlist } = useShop();
  const { isAuthenticated } = useAuth();
  const { formatPrice } = useI18n();

  const variants = product.variants || [];
  const availableColors = useMemo<string[]>(() => {
    const colors: string[] = Array.from(
      new Set<string>(variants.map((v: any) => String(v.color)))
    );
    return colors.length ? colors : ["Default"];
  }, [variants]);

  const availableSizes = useMemo<string[]>(() => {
    const sizes: string[] = Array.from(
      new Set<string>(variants.map((v: any) => String(v.size)))
    );
    return sizes.length
      ? sizes
      : product.sizes?.length
      ? product.sizes.map(String)
      : ["S", "M", "L", "XL", "XXL"];
  }, [variants, product.sizes]);

  const [selectedColor, setSelectedColor] = useState(availableColors[0]);
  const [selectedSize, setSelectedSize] = useState(availableSizes[0] || "M");
  const [activeImg, setActiveImg] = useState(product.image);

  const galleryImages = useMemo(() => {
    const imgs = [product.image];
    if (Array.isArray(product.images)) {
      product.images.forEach((img) => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    }
    return imgs;
  }, [product]);

  const activeVariant = useMemo(() => {
    return variants.find(
      (v) => v.color === selectedColor && v.size === selectedSize
    );
  }, [variants, selectedColor, selectedSize]);

  const displayStock = activeVariant ? activeVariant.stock : product.stock ?? 0;
  const displayPrice = activeVariant?.price ?? product.new_price;
  const oldPrice = product.old_price;
  const discountPct =
    oldPrice && oldPrice > displayPrice
      ? Math.round(((oldPrice - displayPrice) / oldPrice) * 100)
      : 0;

  const isWishlisted = wishlistIds.includes(product.id);

  const avgRating = totalReviews
    ? Number(
        (
          reviews.reduce((acc, review) => acc + review.rating, 0) / totalReviews
        ).toFixed(1)
      )
    : Number(product.averageRating || product.avgRating || 0);

  const addToCart = (redirectToCart = false) => {
    if (displayStock <= 0) {
      toast.error("Selected variant is out of stock");
      return;
    }
    handleAddToCart(product.id, { size: selectedSize, color: selectedColor });
    toast.success(`Added (${selectedColor} / ${selectedSize}) to cart`);
    if (redirectToCart) {
      navigate("/cart");
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to save items to your wishlist");
      return;
    }
    try {
      const res = await toggleWishlist(product.id);
      if (res) {
        toast.success(
          res.added ? "Added to wishlist" : "Removed from wishlist"
        );
      }
    } catch (error) {
      toast.error(error.message || "Failed to update wishlist");
    }
  };

  return (
    <section className="lazada-container">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-4 p-4 md:p-5 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-800">
            <div className="aspect-[4/5] w-full rounded-md overflow-hidden bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 mb-3">
              <img
                src={activeImg || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImg(img)}
                  className={`w-16 h-16 rounded overflow-hidden border-2 shrink-0 p-0 cursor-pointer bg-white ${
                    (activeImg || product.image) === img
                      ? "border-[#F57224]"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Center: Product Details & Variant Picker */}
          <div className="lg:col-span-5 p-4 md:p-6 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-800 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <Tag color="#E91E63" className="border-0 font-bold text-[11px] m-0">
                    LazMall
                  </Tag>
                  <span className="text-xs text-slate-500 capitalize">
                    {product.category}
                  </span>
                </div>
                <h1 className="m-0 text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {product.name}
                </h1>
              </div>

              <Tooltip
                title={
                  isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"
                }
              >
                <Button
                  shape="circle"
                  size="large"
                  onClick={handleToggleWishlist}
                  icon={
                    isWishlisted ? (
                      <HeartFilled className="text-red-500" />
                    ) : (
                      <HeartOutlined />
                    )
                  }
                />
              </Tooltip>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <Rate disabled allowHalf value={avgRating} className="text-sm text-amber-400" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {avgRating > 0 ? avgRating : "New"}
                </span>
              </div>
              <span>|</span>
              <span>{totalReviews} Ratings</span>
              <span>|</span>
              <span>{product.soldCount || 0} Sold</span>
            </div>

            {/* Lazada Price Banner */}
            <div className="mt-4 p-4 rounded-md bg-[#FAFAFA] dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl font-extrabold text-[#F57224]">
                  {formatPrice(displayPrice)}
                </span>
                {oldPrice > displayPrice && (
                  <>
                    <span className="text-sm text-slate-400 line-through">
                      {formatPrice(oldPrice)}
                    </span>
                    <Tag color="#F57224" className="border-0 font-bold">
                      -{discountPct}%
                    </Tag>
                  </>
                )}
              </div>
            </div>

            {product.description && (
              <p className="mt-3 mb-0 text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                {product.description}
              </p>
            )}

            <Divider className="my-4" />

            {/* Color Selector */}
            {availableColors.length > 0 && (
              <div className="mb-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  Color:{" "}
                  <span className="text-slate-900 dark:text-slate-100">
                    {selectedColor}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-3.5 py-1.5 rounded text-sm cursor-pointer transition-all ${
                          active
                            ? "border-2 border-[#F57224] bg-orange-50 dark:bg-orange-950/30 text-[#F57224] font-semibold"
                            : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#F57224]"
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="mb-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                Size:{" "}
                <span className="text-slate-900 dark:text-slate-100">
                  {selectedSize}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-3 py-1.5 rounded text-sm cursor-pointer transition-all ${
                        active
                          ? "border-2 border-[#F57224] bg-orange-50 dark:bg-orange-950/30 text-[#F57224] font-semibold"
                          : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#F57224]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Stock:{" "}
              <span
                className={
                  displayStock > 0
                    ? "text-emerald-600 font-semibold"
                    : "text-red-500 font-semibold"
                }
              >
                {displayStock > 0
                  ? `${displayStock} pieces available`
                  : "Out of stock"}
              </span>
              {activeVariant?.sku ? ` · SKU: ${activeVariant.sku}` : ""}
            </div>

            {/* Signature Lazada Dual Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-auto">
              <Button
                size="large"
                disabled={displayStock <= 0}
                onClick={() => addToCart(true)}
                icon={<ThunderboltOutlined />}
                className="h-12 font-bold text-white border-0 bg-[#2ABBE8] hover:bg-[#1BA5D1]"
              >
                Buy Now
              </Button>
              <Button
                type="primary"
                size="large"
                disabled={displayStock <= 0}
                onClick={() => addToCart(false)}
                icon={<ShoppingCartOutlined />}
                className="h-12 font-bold border-0 bg-[#F57224] hover:bg-[#D85B12]"
              >
                {displayStock > 0 ? "Add to Cart" : "Out of Stock"}
              </Button>
            </div>
          </div>

          {/* Right: Lazada Delivery & Seller Sidebar */}
          <div className="lg:col-span-3 p-4 md:p-5 bg-[#FAFAFA] dark:bg-slate-900/60 space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Delivery & Service
              </div>
              <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CarOutlined className="text-[#0F146D] dark:text-[#2ABBE8] text-base mt-0.5" />
                  <div>
                    <div className="font-semibold">Standard Express</div>
                    <div className="text-xs text-slate-500">
                      2–4 business days · Cash on Delivery available
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <UndoOutlined className="text-[#F57224] text-base mt-0.5" />
                  <div>
                    <div className="font-semibold">7 Days Free Return</div>
                    <div className="text-xs text-slate-500">
                      Change of mind & RMA dispute protection
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <SafetyCertificateOutlined className="text-emerald-600 text-base mt-0.5" />
                  <div>
                    <div className="font-semibold">100% Authentic</div>
                    <div className="text-xs text-slate-500">
                      Escrow-protected payment release
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Divider className="my-3" />

            {/* Sold By Shop Box */}
            <div className="bg-white dark:bg-slate-800 rounded-md p-3.5 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] uppercase font-semibold text-slate-400 mb-1">
                Sold By
              </div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <ShopOutlined className="text-[#F57224]" />
                  <span>{product.shop?.name || "Faxhion Official Flagship"}</span>
                </div>
                <CheckCircleOutlined className="text-emerald-500" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link to="/chat">
                  <Button block size="small" icon={<MessageOutlined />}>
                    Chat
                  </Button>
                </Link>
                {product.shop?.slug ? (
                  <Link to={`/shop/${product.shop.slug}`}>
                    <Button block size="small" type="primary" ghost>
                      Visit Store
                    </Button>
                  </Link>
                ) : (
                  <Link to="/">
                    <Button block size="small" type="primary" ghost>
                      Visit Store
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDisplay;
