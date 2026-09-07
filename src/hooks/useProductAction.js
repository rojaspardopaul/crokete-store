import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import { SidebarContext } from "@context/SidebarContext";
import useAddToCart from "@hooks/useAddToCart";
import { notifyError } from "@utils/toast";
import useUtilsFunction from "@hooks/useUtilsFunction";

export default function useProductAction({
  product,
  attributes,
  globalSetting,
  onCloseModal, // optional for modal flow
  withRouter = false, // if true, enable handleMoreInfo
}) {
  const router = withRouter ? useRouter() : null;
  const { setIsLoading, isLoading } = useContext(SidebarContext) || {};
  const { handleAddItem } = useAddToCart();
  const { getNumber, showingTranslateValue } = useUtilsFunction();

  // States
  const [value, setValue] = useState("");
  const [price, setPrice] = useState(0);
  const [selectedImage, setSelectedImage] = useState("");
  const [originalPrice, setOriginalPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [selectVariant, setSelectVariant] = useState({});
  const [selectVa, setSelectVa] = useState({});
  const [variantTitle, setVariantTitle] = useState([]);
  const [variants, setVariants] = useState([]);
  const [isReadMore, setIsReadMore] = useState(false);

  const currency = globalSetting?.default_currency || "$";

  const getVariantAttributeKeys = (variants) => {
    const fixedFields = new Set([
      "originalPrice",
      "price",
      "discount",
      "quantity",
      "barcode",
      "sku",
      "productId",
      "image",
      "_id",
      "id",
    ]);
    return Object.keys(variants?.[0] || {}).filter((key) => !fixedFields.has(key));
  };

  // Handle variant & price updates
  useEffect(() => {
    // console.log('value', value, product);
    if (value) {
      const attributeKeys = getVariantAttributeKeys(product?.variants);
      const result = product?.variants?.filter((variant) =>
        Object.keys(selectVa)
          .filter((key) => attributeKeys.includes(key))
          .every((key) => selectVa[key] === variant[key])
      );

      const res = result?.map(
        ({
          originalPrice,
          price,
          discount,
          quantity,
          barcode,
          sku,
          productId,
          image,
          ...rest
        }) => ({
          ...rest,
        })
      );

      const filterKey = attributeKeys.filter((key) =>
        res.some((variant) => Object.prototype.hasOwnProperty.call(variant, key))
      );
      const selectVar = filterKey?.reduce(
        (obj, key) => ({ ...obj, [key]: selectVariant[key] }),
        {}
      );
      const newObj = Object.entries(selectVar).reduce(
        (a, [k, v]) => (v ? ((a[k] = v), a) : a),
        {}
      );

      const result2 = result?.find((v) =>
        Object.keys(newObj).every((k) => newObj[k] === v[k])
      );

      // console.log("result2", result2);

      if (result.length <= 0 || result2 === undefined) return setStock(0);

      setVariants(result);
      setSelectVariant(result2);
      setSelectedImage(result2?.image);
      setStock(result2?.quantity);
      const price = getNumber(result2?.price);
      const originalPrice = getNumber(result2?.originalPrice);
      const discountPercentage = getNumber(
        ((originalPrice - price) / originalPrice) * 100
      );
      setDiscount(getNumber(discountPercentage));
      setPrice(price);
      setOriginalPrice(originalPrice);
    } else if (product?.variants?.length > 0) {
      const firstVariant = product.variants[0];
      const attributeKeys = getVariantAttributeKeys(product.variants);
      const result = product?.variants?.filter((variant) =>
        Object.keys(selectVa)
          .filter((key) => attributeKeys.includes(key))
          .every((key) => selectVa[key] === variant[key])
      );

      setVariants(result);
      setStock(firstVariant?.quantity);
      setSelectVariant(firstVariant);
      if (Object.keys(selectVa).length === 0) {
        setSelectVa(
          Object.fromEntries(attributeKeys.map((key) => [key, firstVariant[key]]))
        );
      }
      setSelectedImage(firstVariant?.image);
      const price = getNumber(firstVariant?.price);
      const originalPrice = getNumber(firstVariant?.originalPrice);
      const discountPercentage = getNumber(
        ((originalPrice - price) / originalPrice) * 100
      );
      setDiscount(getNumber(discountPercentage));
      setPrice(price);
      setOriginalPrice(originalPrice);
    } else {
      setStock(product?.stock);
      setSelectedImage(product?.image[0]);
      const price = getNumber(product?.prices?.price);
      const originalPrice = getNumber(product?.prices?.originalPrice);
      const discountPercentage = getNumber(
        ((originalPrice - price) / originalPrice) * 100
      );
      setDiscount(getNumber(discountPercentage));
      setPrice(price);
      setOriginalPrice(originalPrice);
    }
  }, [
    product?.prices?.discount,
    product?.prices?.originalPrice,
    product?.prices?.price,
    product?.stock,
    product?.variants,
    selectVa,
    selectVariant,
    value,
  ]);

  // Handle variant title mapping
  useEffect(() => {
    if (!product?.variants || !attributes) return;
    const res = Object.keys(Object.assign({}, ...product?.variants));
    const varTitle = attributes?.filter((att) => res.includes(att?._id));
    setVariantTitle(varTitle?.sort());
  }, [variants, attributes, product?.variants]);

  // Add to cart
  const handleAddToCart = (product, quantity = 1) => {
    if (product?.variants?.length === 1 && product?.variants[0].quantity < 1)
      return notifyError("Stock no válido!");
    if (stock <= 0) return notifyError("Stock no válido!");
    if (quantity > stock) return notifyError("Stock no válido!");

    const selectedVariantName = variantTitle
      ?.map((att) =>
        att?.variants?.find((v) => v._id === selectVariant[att._id])
      )
      .map((el) => showingTranslateValue(el?.name));

    if (
      product?.variants.map(
        (variant) =>
          Object.entries(variant).sort().toString() ===
          Object.entries(selectVariant).sort().toString()
      )
    ) {
      const { variants, categories, description, ...updatedProduct } = product;
      const newItem = {
        ...updatedProduct,
        id:
          product?.variants.length <= 0
            ? product._id
            : product._id +
              "-" +
              variantTitle?.map((att) => selectVariant[att._id]).join("-"),
        title:
          product?.variants.length <= 0
            ? showingTranslateValue(product.title)
            : showingTranslateValue(product.title) + "-" + selectedVariantName,
        image: selectedImage,
        variant: product?.variants?.length > 0 ? selectVariant : undefined,
        price:
          product.variants.length === 0
            ? getNumber(product.prices.price)
            : getNumber(price),
        originalPrice:
          product.variants.length === 0
            ? getNumber(product.prices.originalPrice)
            : getNumber(originalPrice),
      };

      handleAddItem(newItem, quantity, { openCart: false });
    } else {
      return notifyError("Por favor, seleccionar todas las variantes!");
    }
  };

  // Optional for modal/product detail routing
  const handleMoreInfo = (slug) => {
    if (!withRouter) return;
    if (onCloseModal) onCloseModal();
    router.push(`/product/${slug}`);
    setIsLoading?.(!isLoading);
  };

  const category_name = showingTranslateValue(product?.category?.name)
    ?.toLowerCase()
    ?.replace(/[^A-Z0-9]+/gi, "-");

  return {
    // state
    value,
    setValue,
    price,
    stock,
    discount,
    isReadMore,
    setIsReadMore,
    selectedImage,
    originalPrice,
    setSelectedImage,
    selectVariant,
    setSelectVariant,
    selectVa,
    setSelectVa,
    variantTitle,
    variants,
    currency,
    category_name,

    // actions
    handleAddToCart,
    handleMoreInfo,
  };
}
