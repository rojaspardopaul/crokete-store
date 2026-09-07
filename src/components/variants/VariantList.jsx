import useUtilsFunction from "@hooks/useUtilsFunction";

const VariantList = ({
  att,
  variants,
  setValue,
  varTitle,
  selectVariant,
  setSelectVariant,
  setSelectVa,
}) => {
  const { showingTranslateValue } = useUtilsFunction();

  const handleChangeVariant = (v) => {
    setValue(v);
    setSelectVariant({
      ...selectVariant,
      [att]: v,
    });
    setSelectVa((current) => ({ ...current, [att]: v }));
  };

  const uniqueVariants = [
    ...new Map(variants?.map((v) => [v[att], v]).filter(Boolean)).values(),
  ].filter(Boolean);

  const getVariantLabel = (variantValue) => {
    for (const vr of varTitle) {
      if (vr?._id !== att) continue;
      for (const el of vr?.variants || []) {
        if (el?._id === variantValue) {
          return showingTranslateValue(el.name);
        }
      }
    }
    return null;
  };

  return (
    <div className="w-full flex flex-wrap gap-2">
      {uniqueVariants.map((vl) => {
        const label = getVariantLabel(vl[att]);
        if (!label) return null;
        const isSelected = Object?.values(selectVariant).includes(vl[att]);
        return (
          <button
            key={vl[att]}
            onClick={() => handleChangeVariant(vl[att])}
            className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium border-2 transition-all duration-200 cursor-pointer min-w-[60px] ${
              isSelected
                ? "bg-kachabazar-500 text-white border-kachabazar-500 shadow-md"
                : "bg-white text-gray-700 border-gray-200 hover:border-kachabazar-400 hover:bg-kachabazar-50 hover:text-kachabazar-700 hover:shadow-sm"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default VariantList;
