"use client";
import { useEffect, useState } from "react";
import React from "react";
import Link from "next/link";
import axios from "axios";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Fetch_Products_Wishlist } from "../API/page";
import {
  checkAuth,
  Add_To_Cart,
  Get_Cart,
  isSizeRequiredForProduct,
  getAvailableSizes,
} from "../API/page";
import { useRouter } from "next/navigation";
const page = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [isWatchlisted, setIsWatchlisted] = useState([]);
  const [sizeModalProduct, setSizeModalProduct] = useState(null);
  const [modalSelectedSize, setModalSelectedSize] = useState("");
  const [modalSizeError, setModalSizeError] = useState("");
  const [guestCart, setGuestCart] = useState([]);
  useEffect(() => {
    try {
      const savedGuestCart = JSON.parse(localStorage.getItem("cart") || "[]");
      setGuestCart(Array.isArray(savedGuestCart) ? savedGuestCart : []);
    } catch (err) {
      console.error("Failed to parse guest cart from localStorage:", err);
      setGuestCart([]);
    }
  }, []);

  useEffect(() => {
    const savedWatchlist = JSON.parse(
      localStorage.getItem("watchlist") || "[]",
    );

    setIsWatchlisted(Array.isArray(savedWatchlist) ? savedWatchlist : []);
  }, []);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: Fetch_Products_Wishlist,
  });

  const products = data?.data || [];

  const Watchlist_Products = products.filter((product) =>
    isWatchlisted.includes(product._id),
  );

  const removeFromWatchlist = (id) => {
    // console.log(localStorage.getItem("waishlist"));
    localStorage.removeItem(id);
    // console.log(localStorage.getItem("waishlist"));
    const updatedWatchlist = isWatchlisted.filter((item) => item !== id);
    localStorage.setItem("watchlist", JSON.stringify(updatedWatchlist));
    setIsWatchlisted(updatedWatchlist);
  };

  // 1. Verify Authentication & Role
  const {
    data: authData,
    isLoading: authLoading,
    isError: authError,
  } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
  });

  //   useEffect(() => {
  //     if (!authLoading && (authError || !authData?.user)) {
  //       router.push("/User_Profile/Login");
  //     }

  //     console.table("User data : ", authData);
  //   }, [authData, authLoading, authError, router]);

  const isAuthorized =
    authData?.user?.role === "user" ||
    authData?.user?.role === "super_admin" ||
    authData?.user?.role === "admin";
  //localstorage add to cart
  const saveToGuestCart = (product, selectedSize = null) => {
    setGuestCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          (item.productId?._id || item.productId) === product._id &&
          (item.size || null) === (selectedSize || null),
      );

      let updatedCart;
      if (existingIndex > -1) {
        updatedCart = prevCart.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item,
        );
      } else {
        updatedCart = [
          ...prevCart,
          {
            productId: product,
            quantity: 1,
            size: selectedSize || null,
          },
        ];
      }

      localStorage.setItem("cart", JSON.stringify(updatedCart));
      return updatedCart;
    });
    console.log("Product added to guest cart:", product, "Size:", selectedSize);
    setSizeModalProduct(null);
    setModalSelectedSize("");
    setModalSizeError("");
  };

  const addToCartMutation = useMutation({
    mutationFn: Add_To_Cart,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart", userId],
      });
      setSizeModalProduct(null);
      setModalSelectedSize("");
      setModalSizeError("");
      console.log("Product added successfully");
    },
    onError: (error) => {
      console.log(error.message);
    },
  });
  // const userId =
  const userId = authData?.user?._id;
  const handleAddToCart = (product) => {
    if (!userId) {
      saveToGuestCart(product, null);
      return;
    }
    if (isSizeRequiredForProduct(product)) {
      setSizeModalProduct(product);
      setModalSelectedSize("");
      setModalSizeError("");
      return;
    }
    addToCartMutation.mutate({
      userId,
      productId: product._id,
      quantity: 1,
      size: null,
    });
  };

  const handleConfirmSizeAddToCart = () => {
    if (!sizeModalProduct) return;
    if (!modalSelectedSize) {
      setModalSizeError("Please select a size before adding to cart.");
      return;
    }
    setModalSizeError("");
    if (!userId) {
      saveToGuestCart(sizeModalProduct, modalSelectedSize);
      return;
    }
    addToCartMutation.mutate({
      userId,
      productId: sizeModalProduct._id,
      quantity: 1,
      size: modalSelectedSize,
    });
  };

  const { data: cartData, isLoading: cartLoading } = useQuery({
    queryKey: ["cart", userId],
    queryFn: () => Get_Cart(userId),
    enabled: !!userId,
  });
  const cartItems = cartData?.data?.items || [];

  // if (authLoading) {
  //     return (
  //         <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
  //             <p className="text-[#3a405a] font-medium text-sm">Loading...</p>
  //         </div>
  //     );
  // }

  // Restricted Access UI for non-admin users
  // if (!isAuthorized) {
  //     return (
  //         <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
  //             <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center relative overflow-hidden">
  //                 <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
  //                     <span className="material-icons text-3xl">gpp_maybe</span>
  //                 </div>

  //                 <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3 shadow-sm">
  //                     Restricted Access
  //                 </span>

  //                 <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
  //                     Admin Permission Required
  //                 </h2>

  //                 <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-8 leading-relaxed">
  //                     You do not have administrative privileges to access the Admin Dashboard. Only authorized administrators can manage site features.
  //                 </p>

  //                 <Link
  //                     href="/Components/Home"
  //                     className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
  //                 >
  //                     <span className="material-icons text-base">home</span>
  //                     Return to Home
  //                 </Link>
  //             </div>
  //         </div>
  //     );
  // }
  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Error fetching products!</p>;
  return (
    <>
      {isWatchlisted.length !== 0 ? (
        <>
          <div className="mx-auto grid w-full grid-cols-1 gap-4 p-3 sm:p-5 lg:grid-cols-2 xl:grid-cols-3">
            {Watchlist_Products.map((product) => (
              <div
                key={product._id}
                className="flex min-w-0 gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:gap-4"
              >
                {/* Product Image */}
                <div className="h-28 w-24 shrink-0 overflow-hidden rounded-md bg-gray-50 sm:h-32 sm:w-28">
                  <img
                    src={product.images?.[0]?.url || "/placeholder.png"}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Product Details */}
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 font-medium text-gray-800">
                    {product.title}
                  </h3>

                  <p className="mt-1 truncate text-xs text-gray-500">
                    {product.brand} · {product.category}
                  </p>

                  {/* Price */}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      ₹{product.discountPrice}
                    </span>

                    <span className="text-sm text-gray-400 line-through">
                      ₹{product.price}
                    </span>

                    {product.price > 0 && (
                      <span className="text-xs font-medium text-green-700">
                        {Math.round(
                          ((product.price - product.discountPrice) /
                            product.price) *
                            100,
                        )}
                        % OFF
                      </span>
                    )}
                  </div>

                  {/* Rating */}
                  <p className="mt-2 text-sm text-gray-600">
                    <span className="text-amber-500">★</span> {product.rating} (
                    {product.Number_of_Reviews} reviews)
                  </p>

                  {/* Stock */}
                  <p
                    className={`mt-1 text-xs font-medium ${
                      product.stock > 0 ? "text-green-700" : "text-red-500"
                    }`}
                  >
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                  </p>
                  {/* Wishlist Actions */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {(() => {
                      const inStock = product.stock > 0;

                      const isAlreadyInCart = userId
                        ? cartItems.some(
                            (item) => item.productId?._id === product._id,
                          )
                        : guestCart.some(
                            (item) => item.productId?._id === product._id,
                          );

                      return (
                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={
                            !inStock ||
                            isAlreadyInCart ||
                            cartLoading ||
                            addToCartMutation.isPending
                          }
                          className={`flex flex-1 items-center justify-center gap-1.5
                    rounded-lg border px-3 py-2 text-sm font-semibold
                    transition-colors disabled:opacity-100 disabled:cursor-not-allowed
                    ${
                      !inStock
                        ? "border-red-200 bg-red-50 text-red-600"
                        : isAlreadyInCart
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                        >
                          <span className="material-icons text-lg">
                            {!inStock
                              ? "block"
                              : isAlreadyInCart
                                ? "check_circle"
                                : "shopping_cart"}
                          </span>

                          <span>
                            {!inStock
                              ? "Out of Stock"
                              : isAlreadyInCart
                                ? "Added to Cart"
                                : addToCartMutation.isPending
                                  ? "Adding..."
                                  : "Add to Cart"}
                          </span>
                        </button>
                      );
                    })()}

                    {/* Remove from Wishlist */}
                    <button
                      onClick={() => removeFromWatchlist(product._id)}
                      className="flex flex-1 items-center justify-center gap-1.5
                                                rounded-lg border border-rose-200 bg-rose-50
                                                px-3 py-2 text-sm font-semibold text-rose-700
                                                transition-colors hover:bg-rose-100"
                    >
                      <span className="material-icons text-lg">
                        delete_outline
                      </span>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-screen">
          <span className="material-icons text-6xl text-slate-400">
            favorite_border
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-4">
            Your Wishlist is Empty
          </h2>
          <p className="text-slate-500 mt-2">
            Add products to your wishlist to save them for later.
          </p>
          <Link
            href="/Admin/Product_management/Product_Containers_Display/ProductContainers"
            className="mt-6 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 transition-colors shadow-sm flex items-center gap-1.5"
          >
            <span className="material-icons text-sm">shopping_bag</span>
            Start Shopping
          </Link>
        </div>
      )}

      {sizeModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900">
                Select Size <span className="text-red-500">*</span>
              </h3>
              <button
                type="button"
                onClick={() => setSizeModalProduct(null)}
                disabled={addToCartMutation.isPending}
                className="text-slate-400 hover:text-red-500 disabled:opacity-50"
              >
                <span className="material-icons">close</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4 line-clamp-1">
              {sizeModalProduct.title}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {getAvailableSizes(sizeModalProduct).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setModalSelectedSize(size);
                    setModalSizeError("");
                  }}
                  className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-semibold transition ${
                    modalSelectedSize === size
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 text-slate-700 hover:border-slate-900"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {modalSizeError && (
              <p className="mt-3 text-xs font-semibold text-red-600">
                {modalSizeError}
              </p>
            )}
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setSizeModalProduct(null)}
                disabled={addToCartMutation.isPending}
                className="w-1/2 rounded-xl border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSizeAddToCart}
                disabled={addToCartMutation.isPending}
                className="w-1/2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default page;
