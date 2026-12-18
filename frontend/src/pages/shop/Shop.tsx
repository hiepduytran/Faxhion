import { useRef } from "react";
import Hero from "@/components/shop/Hero/Hero";
import FlashSaleSection from "@/components/shop/FlashSaleSection/FlashSaleSection";
import Popular from "@/components/shop/Popular/Popular";
import Offers from "@/components/shop/Offers/Offers";
import NewCollections from "@/components/shop/NewCollections/NewCollections";
import NewsLetter from "@/components/shop/NewsLetter/NewsLetter";

const Shop = () => {
  const newCollectionsRef = useRef(null);

  const scrollToNewCollections = () => {
    newCollectionsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="pb-8">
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
