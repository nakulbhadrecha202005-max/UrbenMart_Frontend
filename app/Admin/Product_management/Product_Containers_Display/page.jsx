"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import {
  Fetch_Products,
  checkAuth,
  Add_To_Cart,
  isSizeRequiredForProduct,
  getAvailableSizes,
} from "../../../API/page";
import Order_Confirm from "@/app/Order_Confirm/page";
import Link from "next/link";
import { Suspense } from "react";

function Product_Containers_Display_2() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const queryClient = useQueryClient();

  const [selectedSize, setSelectedSize] = useState("");
  const [sizeError, setSizeError] = useState("");
  const [cartFeedback, setCartFeedback] = useState({ type: "", text: "" });
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeSection, setActiveSection] = useState("description");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [product, setProduct] = useState({
    _id: "6abe31316164787017e50966",
    title: "4th products",
    Description: "4th products",
    price: 88,
    discountPrice: 8,
    category: "FreshCart",
    brand: "Groceries2",
    stock: 6,
    images: [
      {
        url: "https://res.cloudinary.com/dvoirnqw7/image/upload/v1790695503/images_8.jpg",
        public_id: "images_8",
        _id: "6abe31316164787017e50966",
      },
      {
        url: "https://res.cloudinary.com/dvoirnqw7/image/upload/v1771487738/creamyButter.jpg",
        public_id: "creamyButter",
        _id: "6abe18ef6164787017e50947",
      },
      {
        url: "https://res.cloudinary.com/dvoirnqw7/image/upload/v1771508756/images.jpg",
        public_id: "images",
        _id: "6abe18ef6164787017e50948",
      },
    ],
    rating: 0,
    Number_of_Reviews: 0,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: Fetch_Products,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const { data: authData } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
    retry: false,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
  console.log("authData", authData);

  useEffect(() => {
    if (data?.data && id) {
      const selectedProduct = data.data.find((item) => item._id === id);
      setProduct(selectedProduct || null);
    }
  }, [data, id]);

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    mobileNo: "",
  });

  // pincode fetch address api

  // -------------------------------------------------------------
  // HANDLERS
  // -------------------------------------------------------------
  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckDelivery = async () => {
    console.log("Checking delivery status for address:", address.pincode);
    if (address.pincode.trim() === "" || address.pincode.trim().length < 6) {
      alert("Pincode should not be empty or less then 6 digits");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      alert("Please enter a valid pincode in numbers");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(address.mobileNo)) {
      alert("Enter a valid 10-digit Indian mobile number");
      return;
    }
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${address.pincode}`,
    );

    const data = await response.json();

    const data_further_format = data[0].PostOffice;

    if (!data_further_format || data_further_format.length === 0) {
      alert("Unable to find your location. Please check your pincode.");
      return;
    }
    setAddress((prev) => ({
      ...prev,
      state: data_further_format[0]?.State || "",
      city: data_further_format[0]?.District || "",
      country: data_further_format[0]?.Country || "",
    }));
  };

  // Product images fallback
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [{ url: "/fallback-product.png", _id: "fallback" }];

  // Price calculations
  const price = Number(product.price) || 0;
  const discountPrice = Number(product.discountPrice) || 0;

  const finalPrice =
    discountPrice > 0 && discountPrice < price ? discountPrice : price;

  // Discount percentage
  const discountPercentage =
    price > 0 && finalPrice < price
      ? Math.round(((price - finalPrice) / price) * 100)
      : 0;

  const savingAmount = price - finalPrice;

  // Stock check
  const inStock = Number(product.stock) > 0;
  const requiresSize = isSizeRequiredForProduct(product);
  const availableSizes = getAvailableSizes(product);

  const addToCartMutation = useMutation({
    mutationFn: Add_To_Cart,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart", authData?.user?._id],
      });
      setCartFeedback({
        type: "success",
        text: requiresSize
          ? `Added to cart (Size: ${selectedSize}).`
          : "Added to cart successfully.",
      });
    },
    onError: (err) => {
      setCartFeedback({
        type: "error",
        text: err?.message || "Failed to add product to cart.",
      });
    },
  });

  // Quantity Handlers
  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
      setProduct((prev) => ({ ...prev, stock: prev.stock + 1 }));
    }
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
      setProduct((prev) => ({ ...prev, stock: prev.stock - 1 }));
    }
  };

  // Add to cart handler
  const handleAddToCart = () => {
    setCartFeedback({ type: "", text: "" });
    if (!authData?.user?._id) {
      setShowLoginModal(true);
      return;
    }
    if (requiresSize && !selectedSize) {
      setSizeError(
        "Please select a size before adding this item to your cart.",
      );
      return;
    }
    setSizeError("");
    addToCartMutation.mutate({
      userId: authData.user._id,
      productId: product._id,
      quantity,
      size: requiresSize ? selectedSize : null,
    });
  };

  // Buy now handler — called by Order_Confirm on successful API response
  const handleBuyNow = () => {
    setShowOrder(false);
  };

  // Gate Buy Now behind authentication
  const handleBuyNowClick = async () => {
    if (requiresSize && !selectedSize) {
      setSizeError("Please select a size before placing your order.");
      return;
    }
    setSizeError("");
    if (address.pincode.trim() === "" || address.pincode.trim().length < 6) {
      alert("Pincode should not be empty or less then 6 digits");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      alert("Please enter a valid pincode in numbers");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(address.mobileNo)) {
      alert("Enter a valid 10-digit Indian mobile number");
      return;
    }
    if (!authData?.user) {
      setShowLoginModal(true);
      return;
    }
    console.log("Checking delivery status for address:", address.pincode);
    if (address.pincode.trim() === "" || address.pincode.trim().length < 6) {
      alert("Pincode should not be empty or less then 6 digits");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      alert("Please enter a valid pincode in numbers");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(address.mobileNo)) {
      alert("Enter a valid 10-digit Indian mobile number");
      return;
    }
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${address.pincode}`,
    );

    const data = await response.json();

    const data_further_format = data[0].PostOffice;

    if (!data_further_format || data_further_format.length === 0) {
      alert("Unable to find your location. Please check your pincode.");
      return;
    }
    setAddress((prev) => ({
      ...prev,
      state: data_further_format[0]?.State || "",
      city: data_further_format[0]?.District || "",
      country: data_further_format[0]?.Country || "",
    }));
    setShowOrder(true);
  };
  if (requiresSize && !selectedSize) {
    setSizeError("Please select a size before adding this item to your cart.");
    return;
  }
  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Failed to fetch products.</p>;
  if (!product) return <p>Product not found.</p>;

  return (
    <div className="min-h-screen bg-[#f1f3f6] pb-20">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-4">
        <div className="text-xs sm:text-sm text-gray-500 flex gap-2 items-center">
          <span>Home</span>
          <span>›</span>
          <Link href="/Admin/Product_management/Product_Containers_Display/ProductContainers">
            {product.category}
          </Link>
          <span>›</span>
          <span className="text-gray-700 truncate">{product.title}</span>
        </div>
      </div>

      {/* Main Product */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 mt-3">
        <div className="bg-white rounded-sm shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* ================================================= */}
            {/* LEFT IMAGE SECTION */}
            {/* ================================================= */}
            <div className="p-4 sm:p-6">
              <div className="flex flex-col-reverse md:flex-row gap-4">
                {/* LEFT GALLERY SECTION */}
                <div className="flex flex-col-reverse md:flex-row gap-4">
                  {/* 1. THUMBNAILS (Shows if > 1 image) */}
                  {images.length > 1 && (
                    <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto max-h-[450px] scrollbar-thin p-1">
                      {images.map((img, index) => (
                        <button
                          key={img._id || index}
                          type="button"
                          onClick={() => setSelectedImage(index)}
                          className={`relative w-14 h-14 border rounded flex-shrink-0 p-1 transition-all ${
                            selectedImage === index
                              ? "border-orange-500 ring-2 ring-orange-500/20"
                              : "border-gray-200 hover:border-gray-400"
                          }`}
                        >
                          <img
                            src={img.url || "Not Image Found URL not working"}
                            alt={`Thumb ${index + 1}`}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.currentTarget.src = "/fallback-product.png";
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* 2. MAIN DISPLAY IMAGE & ACTIONS */}
                  <div className="relative flex-1 border border-gray-200 rounded-md p-3 bg-white flex flex-col justify-between">
                    {/* Preview Container */}
                    <div
                      className="relative h-[350px] sm:h-[420px] flex items-center justify-center cursor-pointer group"
                      onClick={() => setIsModalOpen(true)}
                    >
                      <img
                        src={
                          images[selectedImage]?.url ||
                          "Not Image Found URL not working"
                        }
                        alt={product.title}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
                        // onError={(e) => {
                        //     e.currentTarget.src = "/fallback-product.png";
                        // }}
                      />

                      {/* Quick Overlay Badge for Mobile */}
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsModalOpen(true);
                          }}
                          className="md:hidden absolute bottom-2 right-2 bg-black/70 hover:bg-black text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">
                            collections
                          </span>
                          {selectedImage + 1}/{images.length}
                        </button>
                      )}
                    </div>

                    {/* Action Buttons Below Image */}
                    <div className="flex flex-col sm:flex-row gap-3 mt-4 pt-3 border-t border-gray-100">
                      {/* ADD TO CART */}
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={!inStock || addToCartMutation.isPending}
                        className="flex-1 bg-[#ff9f00] text-white py-3 px-4 rounded-sm font-semibold hover:bg-[#f39c00] active:scale-[0.99] disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-lg">
                          shopping_cart
                        </span>
                        {addToCartMutation.isPending
                          ? "ADDING..."
                          : "ADD TO CART"}
                      </button>

                      {/* VIEW GALLERY BUTTON */}
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setIsModalOpen(true)}
                          className="flex-1 bg-gray-100 text-gray-800 py-3 px-4 rounded-sm font-semibold hover:bg-gray-200 active:scale-[0.99] transition-all border border-gray-300 flex items-center justify-center gap-2"
                        >
                          <span className="material-symbols-outlined text-lg">
                            collections
                          </span>
                          View All Images ({images.length})
                        </button>
                      )}
                    </div>
                    {cartFeedback.text && (
                      <p
                        className={`mt-2 text-xs font-semibold ${
                          cartFeedback.type === "error"
                            ? "text-red-600"
                            : "text-emerald-700"
                        }`}
                      >
                        {cartFeedback.text}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ================================================= */}
            {/* RIGHT PRODUCT INFORMATION */}
            {/* ================================================= */}
            <div className="p-4 sm:p-6 border-t lg:border-t-0 lg:border-l border-gray-100">
              {/* Brand */}
              <div className="text-sm text-gray-500">
                Brand:{" "}
                <span className="font-medium text-gray-700">
                  {product.brand || "N/A"}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl font-medium text-gray-900 mt-2 leading-7">
                {product.title}
              </h1>

              {/* Rating */}
              {/* <div className="flex items-center gap-3 mt-4">
                                <div className="bg-green-600 text-white text-sm font-semibold px-2 py-1 rounded flex items-center gap-1">
                                    {Number(product.rating || 0).toFixed(1)}
                                    <span>★</span>
                                </div>

                                <span className="text-sm text-gray-500">
                                    {Number(product.Number_of_Reviews || 0)} Ratings & Reviews
                                </span>
                            </div> */}

              {/* Price */}
              <div className="mt-5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-3xl font-semibold text-gray-900">
                    ₹{finalPrice.toLocaleString("en-IN")}
                  </span>

                  {finalPrice < price && (
                    <>
                      <span className="text-gray-500 line-through text-base">
                        ₹{price.toLocaleString("en-IN")}
                      </span>

                      <span className="text-green-600 font-semibold">
                        {discountPercentage}% off
                      </span>
                    </>
                  )}
                </div>

                {savingAmount > 0 && (
                  <p className="text-sm text-green-600 mt-1">
                    You save ₹{savingAmount.toLocaleString("en-IN")}
                  </p>
                )}
              </div>

              {/* Stock */}
              <div className="mt-5">
                {inStock ? (
                  <div>
                    <span className="inline-block bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded">
                      In Stock
                    </span>

                    <span className="text-sm text-gray-500 ml-2">
                      {product.stock} available
                    </span>
                  </div>
                ) : (
                  <span className="inline-block bg-red-100 text-red-600 text-sm font-semibold px-3 py-1 rounded">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Quantity */}
              {inStock && (
                <div className="mt-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </p>

                  <div className="flex items-center border border-gray-300 w-fit">
                    <button
                      onClick={decreaseQuantity}
                      disabled={quantity === 1}
                      className="w-9 h-9 hover:bg-gray-100 disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="w-10 text-center text-sm font-medium">
                      {quantity}
                    </span>

                    <button
                      onClick={increaseQuantity}
                      disabled={quantity >= product.stock}
                      className="w-9 h-9 hover:bg-gray-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {requiresSize && (
                <div className="mt-4">
                  <h3 className="mb-3 text-sm font-semibold text-gray-800">
                    Select Size <span className="text-red-500">*</span>
                  </h3>

                  <div className="flex flex-wrap gap-3">
                    {availableSizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setSizeError("");
                        }}
                        className={`h-11 min-w-11 rounded-md border px-3 text-sm font-medium ${
                          selectedSize === size
                            ? "border-black bg-black text-white"
                            : "border-gray-300 text-gray-700 hover:border-black"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-sm">
                    <span className="font-medium text-gray-600">
                      Selected Size:
                    </span>

                    <span className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1 font-semibold text-blue-700">
                      {selectedSize || "None"}
                    </span>
                  </div>

                  {sizeError && (
                    <p className="mt-2 text-xs font-semibold text-red-600">
                      {sizeError}
                    </p>
                  )}
                </div>
              )}

              {/* Delivery */}
              <div className="border-t border-gray-200 mt-7 pt-5">
                <h3 className="font-semibold text-gray-800 mb-3">
                  Delivery Details
                </h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Pincode
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        name="pincode"
                        maxLength={6}
                        value={address.pincode}
                        onChange={handleAddressChange}
                        placeholder="Enter 6-digit pincode"
                        className="border border-gray-300 px-3 py-2 text-sm rounded-sm outline-none focus:border-blue-500 w-48"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Enter Mobile No
                    </label>
                    <input
                      type="tel"
                      name="mobileNo"
                      maxLength={10}
                      value={address.mobileNo}
                      onChange={handleAddressChange}
                      placeholder="Enter 10-digit mobile number"
                      className="w-full border border-gray-300 px-3 mb-4 py-2 text-sm rounded-sm outline-none focus:border-blue-500"
                    />

                    <button
                      type="button"
                      onClick={handleCheckDelivery}
                      className="bg-blue-600 hover:bg-blue-700 mb-5 text-white font-medium text-xs px-4 py-2.5 rounded-sm uppercase tracking-wide transition-colors"
                    >
                      Check
                    </button>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Flat, House no., Building, Street
                    </label>

                    <input
                      type="text"
                      name="street"
                      value={address.street}
                      onChange={handleAddressChange}
                      placeholder="Enter street address"
                      className="w-full border border-gray-300 px-3 py-2  text-sm rounded-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        City / Town
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={address.city}
                        onChange={handleAddressChange}
                        placeholder="Enter city"
                        className="w-full border border-gray-300 px-3 py-2 text-sm rounded-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={address.country}
                        onChange={handleAddressChange}
                        placeholder="Enter country"
                        className="w-full border border-gray-300 px-3 py-2 text-sm rounded-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={address.state}
                        onChange={handleAddressChange}
                        placeholder="Enter state"
                        className="w-full border border-gray-300 px-3 py-2 text-sm rounded-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Buy Now Button */}
              <div className="mt-4">
                <button
                  onClick={handleBuyNowClick}
                  disabled={!inStock}
                  className="w-full bg-[#fb641b] text-white py-3 rounded-sm font-semibold hover:bg-[#e95a16] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  BUY NOW
                </button>
              </div>

              {/* Highlights */}
              <div className="border-t border-gray-200 mt-6 pt-5">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Product Highlights
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex">
                    <span className="w-32 text-gray-500">Brand</span>
                    <span className="text-gray-800">
                      {product.brand || "N/A"}
                    </span>
                  </div>

                  <div className="flex">
                    <span className="w-32 text-gray-500">Category</span>
                    <span className="text-gray-800">
                      {product.category || "N/A"}
                    </span>
                  </div>

                  <div className="flex">
                    <span className="w-32 text-gray-500">Availability</span>
                    <span className="text-gray-800">
                      {inStock ? `${product.stock} units` : "Out of Stock"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================================================= */}
          {/* DESCRIPTION / SPECIFICATIONS */}
          {/* ================================================= */}
          <div className="bg-white mt-3 rounded-sm shadow-sm border-t border-gray-200">
            <div className="border-b border-gray-200 flex">
              <button
                onClick={() => setActiveSection("description")}
                className={`px-5 sm:px-7 py-4 font-semibold text-sm ${
                  activeSection === "description"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Description
              </button>

              <button
                onClick={() => setActiveSection("specifications")}
                className={`px-5 sm:px-7 py-4 font-semibold text-sm ${
                  activeSection === "specifications"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Specifications
              </button>
            </div>

            <div className="p-4 sm:p-6 text-sm text-gray-700 leading-relaxed">
              {activeSection === "description" ? (
                <p>{product.Description || "No description available."}</p>
              ) : (
                <div className="space-y-2">
                  <p>
                    <strong>Brand:</strong> {product.brand || "N/A"}
                  </p>
                  <p>
                    <strong>Category:</strong> {product.category || "N/A"}
                  </p>
                  <p>
                    <strong>Stock:</strong> {product.stock}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center justify-center">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute -top-10 right-0 text-white font-bold text-xl hover:text-gray-300"
            >
              ✕ Close
            </button>
            <img
              src={images[selectedImage]?.url || "/fallback-product.png"}
              alt="Full View"
              className="max-h-[80vh] max-w-full object-contain rounded"
            />
          </div>
        </div>
      )}

      {/* Order Confirm Modal — shown only when authenticated */}
      {showOrder && product && (
        <Order_Confirm
          product={{
            ...product,
            quantity,
            selectedSize: requiresSize ? selectedSize : null,
          }}
          user={authData?.user?.email || null}
          address={address}
          onClose={() => setShowOrder(false)}
          onConfirmOrder={handleBuyNow}
        />
      )}

      {/* Login Required Modal — shown when unauthenticated user clicks Buy Now */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl flex flex-col items-center">
            {/* Icon */}
            <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center mb-4">
              <span className="material-icons text-3xl text-[#fb641b]">
                lock
              </span>
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-1 text-center">
              Login Required
            </h2>
            <p className="text-sm text-gray-500 text-center mb-6 leading-relaxed">
              You need to be logged in to place an order. Please log in to
              continue.
            </p>

            <div className="flex gap-3 w-full">
              <button
                onClick={() => setShowLoginModal(false)}
                className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
              >
                <span className="material-icons text-base">close</span>
                Cancel
              </button>

              <Link
                href="/User_Profile/Login"
                onClick={() => setShowLoginModal(false)}
                className="flex-1 bg-[#fb641b] hover:bg-[#e95a16] text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1"
              >
                <span className="material-icons text-base">login</span>
                Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default function Product_Containers_Display() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Product_Containers_Display_2 />
    </Suspense>
  );
}
