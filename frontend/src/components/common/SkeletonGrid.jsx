import { Card, Skeleton } from "antd";

const SkeletonGrid = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 gap-4 py-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden rounded-lg border-0 shadow-sm">
          <Skeleton.Image active className="!h-44 !w-full" />
          <div className="mt-3">
            <Skeleton active paragraph={{ rows: 2 }} title={false} />
          </div>
        </Card>
      ))}
    </div>
  );
};

export default SkeletonGrid;
