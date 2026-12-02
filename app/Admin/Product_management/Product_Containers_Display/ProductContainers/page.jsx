"use client";
import { useEffect } from "react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Fetch_Products } from "../../../../API/page";
import {
  checkAuth,
  Add_To_Cart,
  Get_Cart,
  isSizeRequiredForProduct,
  getAvailableSizes,
} from "../../../../API/page";
import { useRouter } from "next/navigation";

export default function ProductContainersDisplay({
  products: initialProducts,
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [PageNumber, setPageNumber] = useState(1);
  const [PostPerpage, setPostPerpage] = useState(20);
  const [isWatchlist, setWatchlist] = useState(false);
  const [sizeModalProduct, setSizeModalProduct] = useState(null);
  const [modalSelectedSize, setModalSelectedSize] = useState("");
  const [modalSizeError, setModalSizeError] = useState("");
  const [guestCart, setGuestCart] = useState([]);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setGuestCart(Array.isArray(savedCart) ? savedCart : []);
  }, []);

  const [watchlist, setWatchlistFinal] = useState(() => {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("watchlist")) || [];
  });
  // Fetch products using existing API function

  const addToGuestCart = (product, size = null) => {
    const existingItem = guestCart.find(
      (item) => item.productId._id === product._id && item.size === size,
    );

    let updatedCart;

    if (existingItem) {
      updatedCart = guestCart.map((item) =>
        item.productId._id === product._id && item.size === size
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      );
    } else {
      updatedCart = [
        ...guestCart,
        {
          productId: product,
          quantity: 1,
          size: size,
        },
      ];
    }

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setGuestCart(updatedCart);

    setSizeModalProduct(null);
    setModalSelectedSize("");
    setModalSizeError("");

    console.log("Product added to guest cart");
  };

  const {
    data: productsResponse,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["products", PageNumber, PostPerpage],
    queryFn: () => Fetch_Products(PageNumber, PostPerpage),
    enabled: !initialProducts,
  });

  // 1. Verify Authentication & Role
  const {
    data: authData,
    isLoading: authLoading,
    isError: authError,
  } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
  });

  // useEffect(() => {
  // if (!authLoading && (authError || !authData?.user)) {
  // router.push("/User_Profile/Login");
  // }

  // console.table("User data : ", authData);
  // }, [authData, authLoading, authError, router]);

  const isAuthorized =
    authData?.user?.role === "user" ||
    authData?.user?.role === "super_admin" ||
    authData?.user?.role === "admin";

  const rawProductsList =
    initialProducts ||
    (Array.isArray(productsResponse)
      ? productsResponse
      : Array.isArray(productsResponse?.data)
        ? productsResponse.data
        : productsResponse?.data?.data || []);

  const totalPages = productsResponse?.pagination?.totalPages || 1;

  // Get unique categories for filter options
  const categories = [
    "all",
    ...new Set(
      rawProductsList.map((p) => p.category?.categoryType).filter(Boolean),
    ),
  ];

  // Filter products by search and category
  const filteredProducts = rawProductsList.filter((product) => {
    const matchesCategory =
      categoryFilter === "all" ||
      product.category?.categoryType === categoryFilter;

    if (!search || !search.trim()) return matchesCategory;
    const query = search.toLowerCase().trim();

    const titleMatch = product.title
      ? String(product.title).toLowerCase().includes(query)
      : false;
    const descMatch = product.Description
      ? String(product.Description).toLowerCase().includes(query)
      : false;
    const categoryMatch = product.category?.categoryType
      ? String(product.category.categoryType).toLowerCase().includes(query)
      : false;
    const brandMatch = product.brand
      ? String(product.brand).toLowerCase().includes(query)
      : false;

    return (
      matchesCategory &&
      (titleMatch || descMatch || categoryMatch || brandMatch)
    );
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "title-asc")
      return (a.title || "").localeCompare(b.title || "");
    if (sortBy === "title-desc")
      return (b.title || "").localeCompare(a.title || "");
    if (sortBy === "price-asc")
      return (Number(a.price) || 0) - (Number(b.price) || 0);
    if (sortBy === "price-desc")
      return (Number(b.price) || 0) - (Number(a.price) || 0);
    if (sortBy === "rating")
      return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    return 0;
  });

  const getProductImage = (product) => {
    if (Array.isArray(product?.images) && product.images.length > 0) {
      const first = product.images[0];
      if (typeof first === "string" && first.trim()) return first;
      if (first?.url) return first.url;
      if (first?.preview) return first.preview;
    }
    return "";
  };

  const addToWatchlist = (productId) => {
    const updatedWatchlist = watchlist.includes(productId)
      ? watchlist.filter((id) => id !== productId)
      : [...watchlist, productId];

    localStorage.setItem("watchlist", JSON.stringify(updatedWatchlist));
    setWatchlistFinal(updatedWatchlist);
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
    if (authLoading) return;

    if (isSizeRequiredForProduct(product)) {
      setSizeModalProduct(product);
      setModalSelectedSize("");
      setModalSizeError("");
      return;
    }
    if (!userId) {
      addToGuestCart(product, null);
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
    if (!userId) {
      addToGuestCart(sizeModalProduct, modalSelectedSize);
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

  const cartItems = userId ? cartData?.data?.items || [] : guestCart;
  // const isAlreadyInCart = cartItems?.filter(
  //     (item) => String(item.productId?._id) === String(product._id)
  // );

  // console.log("Already in cart:", cartItems);
  // console.log("Cart Data:", cartData);

  // console.table()
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
        <p className="text-[#3a405a] font-medium text-sm">Loading...</p>
      </div>
    );
  }

  // Restricted Access UI for non-admin users
  // if (!isAuthorized) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
  //       <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center relative overflow-hidden">
  //         <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
  //           <span className="material-icons text-3xl">gpp_maybe</span>
  //         </div>

  //         <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3 shadow-sm">
  //           Restricted Access
  //         </span>

  //         <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
  //           Admin Permission Required
  //         </h2>

  //         <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-8 leading-relaxed">
  //           You do not have administrative privileges to access the Admin
  //           Dashboard. Only authorized administrators can manage site features.
  //         </p>

  //         <Link
  //           href="/Components/Home"
  //           className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
  //         >
  //           <span className="material-icons text-base">home</span>
  //           Return to Home
  //         </Link>
  //       </div>
  //     </div>
  //   );
  // }
  return (
    <main className="min-h-screen bg-[#f8fafc] py-6 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Banner / Title */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 mb-2">
              Explore Products
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Customer Product Catalog
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Browse all available products, compare prices, check ratings, and
              shop best deals.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/Admin/Product_management/Product_Containers_Display"
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-colors shadow-sm flex items-center gap-1.5"
            >
              <span className="material-icons text-sm">storefront</span>
              View Product Details
            </Link>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Bar */}
          <div className="relative flex-1">
            <span className="material-icons absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, brand, category..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <span className="material-icons text-base">clear</span>
              </button>
            )}
          </div>

          {/* Filters & Sorting */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-600 shrink-0">
                Category:
              </span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none bg-slate-50 hover:bg-white transition-all cursor-pointer capitalize"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="capitalize">
                    {cat === "all" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-600 shrink-0">
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none bg-slate-50 hover:bg-white transition-all cursor-pointer"
              >
                <option value="default">Default Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="title-asc">Title: A to Z</option>
                <option value="title-desc">Title: Z to A</option>
              </select>
            </div>

            <span className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
              {sortedProducts.length} Product
              {sortedProducts.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* Loading Grid Skeleton */}
        {isLoading && !initialProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 animate-pulse"
              >
                <div className="h-44 bg-slate-200 rounded-xl w-full" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-6 bg-slate-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : // : isError && !initialProducts ? (
        // <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
        //     <span className="material-icons text-3xl text-rose-500">error_outline</span>
        //     <h3 className="text-base font-bold text-slate-800">Error Loading Products</h3>
        //     <p className="text-xs text-slate-500 max-w-sm mx-auto">
        //         {error?.message || "Failed to load products from server."}
        //     </p>
        // </div>
        // )
        sortedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <span className="material-icons text-4xl text-slate-300">
              inventory_2
            </span>
            <h3 className="text-base font-bold text-slate-700">
              No Products Available
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {search || categoryFilter !== "all"
                ? "No products match your search or filter selection."
                : "Check back soon for new inventory."}
            </p>
          </div>
        ) : (
          /* Customer Product Display Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {sortedProducts.map((product) => {
              const price = Number(product.price) || 0;
              const discountPrice = Number(product.discountPrice) || 0;
              const hasDiscount = discountPrice > 0 && discountPrice < price;
              const finalPrice = hasDiscount ? discountPrice : price;
              const discountPercentage = hasDiscount
                ? Math.round(((price - discountPrice) / price) * 100)
                : 0;

              const inStock = Number(product.stock) > 0;
              const rating = Number(product.rating || 0);
              const reviewsCount = Number(product.Number_of_Reviews || 0);
              const imageUrl = getProductImage(product);

              return (
                <div
                  key={product._id || product.title}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                >
                  <div>
                    {/* Product Image Container */}
                    <div className="relative flex h-48 items-center justify-center overflow-hidden border-b border-gray-100 bg-gray-50 p-4 sm:h-52">
                      {/* Discount Tag */}
                      <span className="absolute top-3 left-3 z-10 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-sm">
                        {discountPercentage}% OFF
                      </span>

                      {/* Stock Tag & Watchlist Button Container */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                        {/* Stock Tag */}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            inStock
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {inStock
                            ? `${product.stock} In Stock`
                            : "Out of Stock"}
                        </span>

                        {/* {(JSON.parse(localStorage.getItem("watchlist")) || []).map((id, indx) => ( */}
                        <button
                          type="button"
                          // key={id}
                          onClick={() => {
                            setWatchlist(!isWatchlist);
                            addToWatchlist(product._id);
                          }}
                          title="Add to Watchlist"
                          className="w-7 h-7 rounded-full bg-white/90 hover:bg-white hover:text-slate-600 text-rose-500 shadow-xs border border-slate-200 flex items-center justify-center transition-all active:scale-95"
                        >
                          <span className="material-icons">
                            {watchlist.includes(product._id)
                              ? "favorite"
                              : "favorite_border"}
                          </span>
                        </button>
                        {/* // ))} */}
                        {/* ADD TO WATCHLIST BUTTON */}
                      </div>

                      <Link
                        href={`/Admin/Product_management/Product_Containers_Display?id=${product._id}`}
                        className="w-full h-full flex items-center justify-center"
                      >
                        <img
                          src={
                            imageUrl ||
                            "https://placehold.co/500x500/png?text=No+Image"
                          }
                          alt={product.title}
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
                          // onError={(e) => {
                          //     e.currentTarget.onerror = null;
                          //     // e.currentTarget.src = "https://img.freepik.com/free-vector/delivery-service-with-truck-boxes-mobile-app_1048-2391.jpg?semt=ais_hybrid&w=740&q=80";
                          // }}
                        />
                      </Link>
                    </div>

                    {/* Product Details */}
                    <div className="p-4 space-y-2">
                      {/* Category & Brand */}
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        <span className="truncate max-w-[120px]">
                          {product.brand || "Generic"}
                        </span>
                        <span className="text-amber-600 truncate max-w-[120px]">
                          {product.category || "General"}
                        </span>
                      </div>

                      {/* Title */}
                      <Link
                        href={`/Admin/Product_management/Product_Containers_Display?id=${product._id}`}
                      >
                        <h3 className="text-sm font-bold text-slate-800 line-clamp-2 hover:text-amber-600 transition-colors leading-snug">
                          {product.title}
                        </h3>
                      </Link>

                      {/* Rating & Reviews */}
                      {/* <div className="flex items-center gap-1.5 pt-1">
                        <div className="bg-emerald-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <span>{rating.toFixed(1)}</span>
                          <span className="text-[10px]">★</span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          ({reviewsCount} review{reviewsCount === 1 ? "" : "s"})
                        </span>
                      </div> */}

                      {/* Pricing */}
                      <div className="pt-2 flex items-baseline gap-2 flex-wrap">
                        <span className="text-lg font-extrabold text-slate-900">
                          ₹{finalPrice.toLocaleString("en-IN")}
                        </span>

                        {hasDiscount && (
                          <span className="text-xs text-slate-400 line-through">
                            ₹{price.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="p-4 pt-0 mt-2">
                    <div className="grid grid-cols-2 gap-2.5 w-full mt-3">
                      {/* VIEW PRODUCT DETAILS BUTTON */}
                      <Link
                        href={`/Admin/Product_management/Product_Containers_Display?id=${product._id}`}
                        className="w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-[0.98] border border-slate-200"
                      >
                        <span className="material-icons text-sm text-slate-500">
                          visibility
                        </span>
                        <span className="truncate">View Details</span>
                      </Link>
                      {/* Add to Cart Button */}
                      {(() => {
                        const isAlreadyInCart = (cartItems || []).some(
                          (item) =>
                            String(item.productId?._id) === String(product._id),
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
                            className={`w-full py-2.5 px-3 rounded-xl text-[10px] font-bold
                                                                    flex items-center justify-center gap-1.5
                                                                    transition-colors duration-200
                                                                    disabled:opacity-100 disabled:cursor-not-allowed
                                                                    ${
                                                                      !inStock
                                                                        ? "bg-red-100 text-red-700 border border-red-300"
                                                                        : isAlreadyInCart
                                                                          ? "bg-blue-100 text-blue-800 border border-blue-300"
                                                                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                                                    }`}
                          >
                            <span className="material-icons text-[10px]">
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
                                  : "Add to Cart"}
                            </span>
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Size Selection Modal for Clothing / Footwear / Sized Products */}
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
    </main>
  );
}
