const DescriptionBox = ({ description }) => {
  return (
    <div className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line py-2">
      {description || "No detailed description provided for this product."}
    </div>
  );
};

export default DescriptionBox;
