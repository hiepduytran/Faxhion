import { Outlet } from "react-router-dom";
import Navbar from "@/components/shop/Navbar/Navbar";
import Footer from "@/components/shop/Footer/Footer";

const ShopLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#EFF0F5] dark:bg-[#0B1120]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default ShopLayout;
