import { Link } from "react-router-dom";
import { Breadcrumb } from "antd";
import { HomeOutlined } from "@ant-design/icons";

const BreadCrum = ({ product }) => {
  const categorySlug = (product?.category || "women").toLowerCase();

  return (
    <div className="lazada-container py-3">
      <Breadcrumb
        items={[
          {
            title: (
              <Link to="/" className="text-slate-500 hover:text-[#F57224]">
                <HomeOutlined className="mr-1" />
                Home
              </Link>
            ),
          },
          {
            title: (
              <Link
                to={`/${categorySlug}`}
                className="capitalize text-slate-500 hover:text-[#F57224]"
              >
                {product.category}
              </Link>
            ),
          },
          {
            title: (
              <span className="text-slate-800 dark:text-slate-200 font-medium line-clamp-1">
                {product.name}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
};

export default BreadCrum;
