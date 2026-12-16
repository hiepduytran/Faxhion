import { Outlet } from "react-router-dom";
import Navbar from "@/components/shop/Navbar/Navbar";
import Footer from "@/components/shop/Footer/Footer";

const ShopLayout = () => {
  return (
    <div className="shop-layout">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default ShopLayout;
