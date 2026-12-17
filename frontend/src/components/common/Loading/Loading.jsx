import { Spin } from "antd";

const Loading = () => {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3">
      <Spin size="large" />
      <span className="text-sm text-gray-500 dark:text-gray-400">
        Loading Faxhion...
      </span>
    </div>
  );
};

export default Loading;
