import { Link } from "react-router-dom";
import { Rate, Tag } from "antd";
import { useI18n } from "@/hooks/useI18n";

interface ItemProps {
  id: number;
  name: string;
  image: string;
  new_price: number;
  old_price: number;
  averageRating?: number;
  avgRating?: number;
  soldCount?: number;
}

const Item = ({
  id,
  name,
  image,
  new_price,
  old_price,
  averageRating,
  avgRating,
  soldCount = 0,
}: ItemProps) => {
  const ratingValue = averageRating ?? avgRating ?? 4.8;
  const { formatPrice } = useI18n();
  const discountPct =
    old_price > new_price
      ? Math.round(((old_price - new_price) / old_price) * 100)
      : 0;

  return (
    <Link
      to={`/product/${id}`}
      onClick={() => window.scrollTo(0, 0)}
      className="group flex flex-col overflow-hidden rounded-lg border border-gray-100 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-lazada-orange/40 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {discountPct > 0 && (
          <Tag
            color="#F57224"
            className="!absolute !left-2 !top-2 !m-0 !border-0 !font-bold"
          >
            -{discountPct}%
          </Tag>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <p className="line-clamp-2 mb-2 min-h-[38px] text-[13px] font-medium leading-snug text-gray-800 group-hover:text-lazada-orange dark:text-gray-100">
          {name}
        </p>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-lazada-orange">
              {formatPrice(new_price)}
            </span>
            {old_price > new_price && (
              <span className="text-xs text-gray-400 line-through">
                {formatPrice(old_price)}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] text-gray-400">
            <Rate
              disabled
              allowHalf
              defaultValue={ratingValue}
              className="!text-[11px]"
            />
            <span>{soldCount > 0 ? `${soldCount} sold` : "Mall"}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default Item;
