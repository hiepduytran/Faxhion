import React, { useRef } from "react";
import Hero from "@/components/shop/Hero/Hero";
import FlashSaleSection from "@/components/shop/FlashSaleSection/FlashSaleSection";
import Popular from "@/components/shop/Popular/Popular";
import Offers from "@/components/shop/Offers/Offers";
import NewCollections from "@/components/shop/NewCollections/NewCollections";
import NewsLetter from "@/components/shop/NewsLetter/NewsLetter";
import "./CSS/Shop.css";

const Shop = () => {
  const newCollectionsRef = useRef(null);

  const scrollToNewCollections = () => {
    newCollectionsRef.current.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div>
      {/* <Link to={"/order_detail"} className="order-list-button">
        Go To Order List
      </Link> */}

      <Hero scrollToNewCollections={scrollToNewCollections} />
      <FlashSaleSection />
      <Popular />
      <Offers />
      <NewCollections forwardRef={newCollectionsRef} />
      <NewsLetter />
    </div>
  );
};

export default Shop;
