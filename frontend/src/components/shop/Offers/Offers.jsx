import { Link } from "react-router-dom";
import { Button, Tag } from "antd";
import { ThunderboltOutlined, ArrowRightOutlined } from "@ant-design/icons";
import exclusive_img from "@/assets/shop/exclusive_image.png";

const Offers = () => {
  return (
    <section className="lazada-container mt-5">
      <div className="relative overflow-hidden rounded-md bg-gradient-to-r from-[#0F146D] via-[#1B228F] to-[#F57224] text-white shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center px-6 py-8 md:px-10 md:py-10 gap-6">
          <div className="md:col-span-7 space-y-3">
            <Tag
              color="#E91E63"
              className="border-0 font-bold tracking-wider uppercase px-2.5 py-0.5 text-xs"
            >
              <ThunderboltOutlined className="mr-1" />
              LAZMALL EXCLUSIVE
            </Tag>
            <h2 className="m-0 text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight text-white">
              Exclusive Offers For You
            </h2>
            <p className="m-0 text-sm md:text-base text-white/85 max-w-lg">
              Only on Best Sellers Products — Extra platform vouchers & free shipping on orders over $50.
            </p>
            <div className="pt-2">
              <Link to="/women">
                <Button
                  type="primary"
                  size="large"
                  icon={<ArrowRightOutlined />}
                  iconPosition="end"
                  className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-bold h-11 px-6 shadow-md"
                >
                  Check Now
                </Button>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center md:justify-end">
            <img
              src={exclusive_img}
              alt="Exclusive Offers"
              className="max-h-56 md:max-h-64 object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Offers;
