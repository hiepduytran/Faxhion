import { useContext, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { FaStar, FaHeart, FaRegHeart } from "react-icons/fa";
import "./ProductDisplay.css";
import { ShopContext } from "@/context/ShopContext";
import { useAuth } from "@/context/AuthContext";

const ProductDisplay = ({ product, reviews, totalReviews }) => {
  const { handleAddToCart, wishlistIds, toggleWishlist } = useContext(ShopContext);
  const { isAuthenticated } = useAuth();

  const variants = product.variants || [];
  const availableColors = useMemo(() => {
    const colors = Array.from(new Set(variants.map((v) => v.color)));
    return colors.length ? colors : ["Default"];
  }, [variants]);

  const availableSizes = useMemo(() => {
    const sizes = Array.from(new Set(variants.map((v) => v.size)));
    return sizes.length ? sizes : product.sizes?.length ? product.sizes : ["S", "M", "L", "XL", "XXL"];
  }, [variants, product.sizes]);

  const [selectedColor, setSelectedColor] = useState(availableColors[0]);
  const [selectedSize, setSelectedSize] = useState(availableSizes[0] || "M");

  const activeVariant = useMemo(() => {
    return variants.find(
      (v) => v.color === selectedColor && v.size === selectedSize
    );
  }, [variants, selectedColor, selectedSize]);

  const displayStock = activeVariant ? activeVariant.stock : product.stock ?? 0;
  const displayPrice = activeVariant?.price ?? product.new_price;
  const isWishlisted = wishlistIds.includes(product.id);

  const totalRating = totalReviews
    ? Math.ceil(
        reviews.reduce((acc, review) => acc + review.rating, 0) / totalReviews
      )
    : Math.round(product.averageRating || 0);

  const addToCart = () => {
    if (!isAuthenticated) {
      toast.error("Please login to add items to your cart");
      return;
    }
    if (displayStock <= 0) {
      toast.error("Selected variant is out of stock");
      return;
    }
    handleAddToCart(product.id, { size: selectedSize, color: selectedColor });
    toast.success(`Added (${selectedColor} / ${selectedSize}) to cart`);
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to save items to your wishlist");
      return;
    }
    try {
      const res = await toggleWishlist(product.id);
      if (res) {
        toast.success(res.added ? "Added to wishlist" : "Removed from wishlist");
      }
    } catch (error) {
      toast.error(error.message || "Failed to update wishlist");
    }
  };

  return (
    <div className="productdisplay">
      <div className="productdisplay-left">
        <div className="productdisplay-img-list">
          <img src={product.image} alt={product.name} />
          <img src={product.image} alt={product.name} />
          <img src={product.image} alt={product.name} />
        </div>
        <div className="productdisplay-img">
          <img
            className="productdisplay-main-img"
            src={product.image}
            alt={product.name}
          />
        </div>
      </div>
      <div className="productdisplay-right">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <h1>{product.name}</h1>
          <button
            type="button"
            onClick={handleToggleWishlist}
            title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            style={{
              background: "transparent",
              border: "1px solid #e5e7eb",
              borderRadius: "50%",
              width: "44px",
              height: "44px",
              minWidth: "44px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
              margin: 0,
            }}
          >
            {isWishlisted ? (
              <FaHeart color="#ef4444" size={20} />
            ) : (
              <FaRegHeart color="#6b7280" size={20} />
            )}
          </button>
        </div>

        <div className="productdisplay-right-stars">
          {[...Array(5)].map((_, i) => {
            const currentRating = i + 1;
            return (
              <FaStar
                key={i}
                className="star"
                color={currentRating <= totalRating ? "#ffc107" : "#e4e5e9"}
              />
            );
          })}
          <p>({totalReviews} reviews • {product.soldCount || 0} sold)</p>
        </div>

        <div className="productdisplay-right-prices">
          <div className="productdisplay-right-price-old">${product.old_price}</div>
          <div className="productdisplay-right-price-new">${displayPrice}</div>
        </div>

        <div className="productdisplay-right-description">
          {product.description}
        </div>

        {availableColors.length > 0 && (
          <div className="productdisplay-right-size">
            <h1>Select Color</h1>
            <div className="productdisplay-right-sizes">
              {availableColors.map((color) => (
                <div
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  style={{
                    border:
                      selectedColor === color
                        ? "2px solid #ff4141"
                        : "1px solid #ebebeb",
                    fontWeight: selectedColor === color ? 600 : 400,
                  }}
                >
                  {color}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="productdisplay-right-size">
          <h1>Select Size</h1>
          <div className="productdisplay-right-sizes">
            {availableSizes.map((size) => (
              <div
                key={size}
                onClick={() => setSelectedSize(size)}
                style={{
                  border:
                    selectedSize === size
                      ? "2px solid #ff4141"
                      : "1px solid #ebebeb",
                  fontWeight: selectedSize === size ? 600 : 400,
                }}
              >
                {size}
              </div>
            ))}
          </div>
        </div>

        <button disabled={displayStock <= 0} onClick={addToCart}>
          {displayStock > 0 ? "ADD TO CART" : "OUT OF STOCK"}
        </button>

        <p className="productdisplay-right-category">
          <span>Stock ({selectedColor} / {selectedSize}): </span>
          {displayStock > 0 ? `${displayStock} available` : "Out of stock"}
          {activeVariant?.sku ? ` • SKU: ${activeVariant.sku}` : ""}
        </p>
        <p className="productdisplay-right-category">
          <span>Category: </span>
          {product.category}
        </p>
      </div>
    </div>
  );
};

export default ProductDisplay;
