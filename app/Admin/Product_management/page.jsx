"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  checkAuth,
  Fetch_Products,
  updateProduct,
  deleteProduct,
} from "../../API/page";
import {
  QueryClientProvider,
  mutationFn,
  useMutation,
} from "@tanstack/react-query";
export default function ProductManagementPage({ products: initialProducts }) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");

  // Modals state (Pure UI state, no API calls)
  const [viewingProduct, setViewingProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title: "",
    Description: "",
    price: "",
    discountPrice: "",
    category: "",
    brand: "",
    stock: 0,
    images: [],
    isActive: true,
  });

  const [localDeletedIds, setLocalDeletedIds] = useState([]);
  const [localUpdatedProducts, setLocalUpdatedProducts] = useState({});
  const [PageNumber, setPageNumber] = useState(1);
  const [PostPerpage, setPostPerpage] = useState(3);

  const {
    mutate: updateProduct_Update,
    error: IS_Error_forUpdate,
    isLoading: updating_Data,
    isSuccess: Updatted_Successfuly,
  } = useMutation({
    mutationFn: updateProduct,
    onSuccess: (data) => {
      console.log("Product Added:", data);
    },
    onError: (error) => {
      console.log("Product Error:", error.response?.data || error.message);
    },
  });

  const { mutate: deleteProduct_Mutate, isPending: deleting_Data } =
    useMutation({
      mutationFn: deleteProduct,

      onSuccess: (data) => {
        console.log("Product Deleted:", data);

        queryClient.invalidateQueries({
          queryKey: ["products"],
        });

        setDeletingProduct(null);
        setLocalDeletedIds([]);
      },

      onError: (error) => {
        console.log("Delete Error:", error.response?.data || error.message);
      },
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

  useEffect(() => {
    if (!authLoading && (authError || !authData?.user)) {
      router.push("/User_Profile/Login");
    }
  }, [authData, authLoading, authError, router]);

  const isAuthorized =
    authData?.user?.role === "admin" || authData?.user?.role === "super_admin";

  // 2. Read products from prop or existing fetch
  const {
    data: productsResponse,
    isLoading: productsLoading,
    isError: productsFetchError,
    error: productsErrorObj,
  } = useQuery({
    queryKey: ["products", PageNumber, PostPerpage],
    queryFn: () => Fetch_Products(PageNumber, PostPerpage),
    enabled: isAuthorized && !initialProducts,
  });
  // console.log(productsErrorObj?.response?.message);
  const totalPages = productsResponse?.pagination?.totalPages || 1;
  // console.log(productsResponse?.data?.[1]?.images?.[0].url);
  if (productsFetchError || productsErrorObj) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
        <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
            <span className="material-icons text-3xl">gpp_maybe</span>
          </div>
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3 shadow-sm">
            Restricted Access
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
            Something Went wrong
          </h2>
          <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-8 leading-relaxed">
            {productsFetchError ||
              productsErrorObj?.response?.data?.message ||
              productsErrorObj?.message ||
              "Something went wrong" ||
              "Can't connect to server"}
          </p>
          <Link
            href="/Components/Home"
            className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-icons text-base">home</span>
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const rawProductsList =
    initialProducts ||
    (Array.isArray(productsResponse)
      ? productsResponse
      : Array.isArray(productsResponse?.data)
        ? productsResponse.data
        : productsResponse?.data?.data || []);

  // Apply local UI updates/deletions
  const activeProductsList = rawProductsList
    .filter((prod) => !localDeletedIds.includes(prod._id))
    .map((prod) =>
      localUpdatedProducts[prod._id]
        ? { ...prod, ...localUpdatedProducts[prod._id] }
        : prod,
    );

  // 3. Search logic (title, Description, category, brand, price, discountPrice)
  const filteredProducts = activeProductsList.filter((product) => {
    if (!search || !search.trim()) return true;
    const query = search.toLowerCase().trim();

    const titleMatch = product.title
      ? String(product.title).toLowerCase().includes(query)
      : false;
    const descMatch = product.Description
      ? String(product.Description).toLowerCase().includes(query)
      : false;
    const categoryMatch = product.category
      ? String(product.category).toLowerCase().includes(query)
      : false;
    const brandMatch = product.brand
      ? String(product.brand).toLowerCase().includes(query)
      : false;
    const priceMatch =
      product.price !== undefined && product.price !== null
        ? String(product.price).toLowerCase().includes(query)
        : false;
    const discountPriceMatch =
      product.discountPrice !== undefined && product.discountPrice !== null
        ? String(product.discountPrice).toLowerCase().includes(query)
        : false;

    return (
      titleMatch ||
      descMatch ||
      categoryMatch ||
      brandMatch ||
      priceMatch ||
      discountPriceMatch
    );
  });

  // 4. Sort logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "title-asc")
      return (a.title || "").localeCompare(b.title || "");
    if (sortBy === "title-desc")
      return (b.title || "").localeCompare(a.title || "");
    if (sortBy === "price-asc")
      return (Number(a.price) || 0) - (Number(b.price) || 0);
    if (sortBy === "price-desc")
      return (Number(b.price) || 0) - (Number(a.price) || 0);
    if (sortBy === "discountPrice-asc")
      return (Number(a.discountPrice) || 0) - (Number(b.discountPrice) || 0);
    if (sortBy === "discountPrice-desc")
      return (Number(b.discountPrice) || 0) - (Number(a.discountPrice) || 0);
    return 0;
  });

  // Handlers (Pure UI state)
  const startEditing = (prod) => {
    setEditingProduct(prod);
    setEditFormData({
      title: prod.title || "",
      Description: prod.Description || "",
      price: prod.price !== undefined ? prod.price : "",
      discountPrice: prod.discountPrice !== undefined ? prod.discountPrice : "",
      category: prod.category || "",
      brand: prod.brand || "",
      stock: prod.stock !== undefined ? prod.stock : 0,
      images: prod.images || [],
      isActive: prod.isActive !== undefined ? prod.isActive : true,
    });
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };
  const handleEditImageChange = (e) => {
    const files = Array.from(e.target.files);

    setEditFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...files],
    }));

    e.target.value = "";
  };

  const handleReplaceImage = (index, file) => {
    setEditFormData((prev) => {
      const updatedImages = [...prev.images];
      const currentItem = updatedImages[index];

      if (currentItem instanceof File) {
        updatedImages[index] = file;
      } else if (currentItem && typeof currentItem === "object") {
        updatedImages[index] = {
          ...currentItem,
          file: file,
        };
      } else {
        updatedImages[index] = {
          url: currentItem,
          file: file,
        };
      }

      return {
        ...prev,
        images: updatedImages,
      };
    });
  };

  const removeEditImage = (index) => {
    setEditFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (file, existingPublicId) => {
    const data = new FormData();

    data.append("file", file);
    data.append("upload_preset", "DishImages");

    if (existingPublicId) {
      data.append("public_id", existingPublicId);
    }

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dvoirnqw7/image/upload",
      {
        method: "POST",
        body: data,
      },
    );

    const result = await res.json();

    if (!res.ok) {
      console.error("Cloudinary Error Response:", result);
      throw new Error(result?.error?.message || "Image upload failed");
    }

    return {
      url: result.secure_url,
      public_id: result.public_id,
      delete_token: result.delete_token,
    };
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingProduct || isUploading) return;

    try {
      setIsUploading(true);

      const updatedImages = [];

      for (const img of editFormData.images) {
        if (img instanceof File) {
          const result = await handleFileUpload(img);
          updatedImages.push({
            url: result.url,
            public_id: result.public_id,
          });
        } else if (img && img.file) {
          const result = await handleFileUpload(img.file, img.public_id);
          updatedImages.push({
            url: result.url,
            public_id: img.public_id || result.public_id,
          });
        } else if (img && typeof img === "object") {
          updatedImages.push({
            url: img.url,
            public_id: img.public_id,
          });
        } else if (typeof img === "string") {
          updatedImages.push({
            url: img,
            public_id: "",
          });
        }
      }

      const updatedData = {
        ...editFormData,
        price: Number(editFormData.price),
        discountPrice:
          editFormData.discountPrice === ""
            ? 0
            : Number(editFormData.discountPrice),
        stock: Number(editFormData.stock),
        images: updatedImages,
      };

      setLocalUpdatedProducts((prev) => ({
        ...prev,
        [editingProduct._id]: { ...updatedData },
      }));

      updateProduct_Update({
        id: editingProduct._id,
        data: updatedData,
      });

      setEditingProduct(null);
    } catch (error) {
      console.log("Image Upload Error:", error.message);
      alert(
        "Image Upload Error: " + (error.message || "Failed to upload image"),
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmDelete = () => {
    if (deletingProduct) {
      deleteProduct_Mutate(deletingProduct._id);
      setDeletingProduct(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
        <p className="text-[#3a405a] font-medium text-sm">
          Checking authorization...
        </p>
      </div>
    );
  }

  console.log(viewingProduct);

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
        <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
            <span className="material-icons text-3xl">gpp_maybe</span>
          </div>
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3 shadow-sm">
            Restricted Access
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
            Admin Permission Required
          </h2>
          <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-8 leading-relaxed">
            You do not have administrative privileges to manage products. Only
            authorized administrators can view products.
          </p>
          <Link
            href="/Components/Home"
            className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-icons text-base">home</span>
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f7fa] py-8 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#8cba80]/20 text-[#2d5724]">
                Admin Control Panel
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Products Catalog
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#3a405a]">
              Product Management
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect, filter, and search products across your store catalog.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/Admin"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              <span className="material-icons text-base">dashboard</span>
              Admin Dashboard
            </Link>
            <Link
              href="/Admin/Product_management/Post_Product_Data"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1"
            >
              <span className="material-icons text-base">storefront</span>
              Upload Products
            </Link>
          </div>
        </div>

        {/* Controls Bar: Search & Sorting */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <span className="material-icons absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPageNumber(1);
              }}
              placeholder="Search by title, description, category, brand, price..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                title="Clear Search"
              >
                <span className="material-icons text-base">clear</span>
              </button>
            )}
          </div>

          {/* Sorting & Counter strip */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="material-icons text-slate-400 text-sm hidden sm:inline-block">
                sort
              </span>
              <span className="text-xs font-bold text-[#3a405a] shrink-0">
                Sort By:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none bg-slate-50 hover:bg-white transition-all cursor-pointer"
              >
                <option value="default">Default Order</option>
                <option value="title-asc">Title A - Z</option>
                <option value="title-desc">Title Z - A</option>
                <option value="price-asc">Price Low to High</option>
                <option value="price-desc">Price High to Low</option>
                <option value="discountPrice-asc">
                  Discount Price Low to High
                </option>
                <option value="discountPrice-desc">
                  Discount Price High to Low
                </option>
              </select>
            </div>

            <span className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 text-[#3a405a] border border-slate-200/80">
              {sortedProducts.length} Product
              {sortedProducts.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* Main Product Display Area */}
        {productsLoading && !initialProducts ? (
          /* SKELETON LOADING UI */
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4 animate-pulse"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-5 bg-slate-200 rounded-md w-24" />
                    <div className="h-5 bg-slate-200 rounded-md w-20" />
                  </div>
                  <div className="h-6 bg-slate-200 rounded-md w-3/4" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-full" />
                    <div className="h-3.5 bg-slate-200 rounded w-5/6" />
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="h-3 bg-slate-200 rounded w-12" />
                      <div className="h-5 bg-slate-200 rounded w-20" />
                    </div>
                    <div className="space-y-1 text-right">
                      <div className="h-3 bg-slate-200 rounded w-16" />
                      <div className="h-5 bg-slate-200 rounded w-20" />
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="h-8 bg-slate-200 rounded-xl w-24" />
                    <div className="h-8 bg-slate-200 rounded-xl w-20" />
                    <div className="h-8 bg-slate-200 rounded-xl w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : productsFetchError && !initialProducts ? (
          /* ERROR STATE UI */
          <div className="bg-white rounded-2xl shadow-sm border border-rose-200 p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <span className="material-icons text-2xl">error_outline</span>
            </div>
            <h3 className="text-base font-bold text-slate-800">
              Failed to Load Products
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {productsErrorObj?.message ||
                "There was an error loading the product catalog."}
            </p>
          </div>
        ) : sortedProducts.length === 0 ? (
          /* EMPTY STATE UI */
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <span className="material-icons text-3xl">search_off</span>
            </div>
            <h3 className="text-base font-bold text-[#3a405a]">
              No products found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {search
                ? `No product records match your search criteria "${search}".`
                : "There are currently no products available."}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f]/30 hover:bg-[#f2b79f]/50 border border-[#f2b79f]/50 transition-colors inline-flex items-center gap-1.5"
              >
                <span className="material-icons text-sm">clear</span>
                Clear Search Query
              </button>
            )}
          </div>
        ) : (
          /* PRODUCT CARDS / TABLE RESPONSIVE VIEW */
          <div className="space-y-6">
            {/* Desktop & Tablet Table View */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[#3a405a]">
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px]">
                        Product Title
                      </th>
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px]">
                        Description
                      </th>
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px]">
                        Category
                      </th>
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px]">
                        Brand
                      </th>
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px]">
                        Price
                      </th>
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px]">
                        Discount Price
                      </th>
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider text-[10px] text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedProducts.map((product) => (
                      <tr
                        key={product._id || product.title}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-4 px-4 font-bold text-[#3a405a] max-w-[200px]">
                          <span className="line-clamp-2" title={product.title}>
                            {product.title}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-600 max-w-[280px]">
                          <p
                            className="line-clamp-2 leading-relaxed"
                            title={product.Description}
                          >
                            {product.Description}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          <span className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#aec5eb]/25 text-[#2f354b] border border-[#aec5eb]/40">
                            {product.category || "N/A"}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#8cba80]/20 text-[#2d5724] border border-[#8cba80]/30">
                            {product.brand || "N/A"}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-800">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </td>
                        <td className="py-4 px-4 font-bold text-emerald-600">
                          {product.discountPrice !== undefined &&
                          product.discountPrice !== null
                            ? `₹${Number(product.discountPrice).toLocaleString("en-IN")}`
                            : "—"}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View Details Button */}
                            <button
                              onClick={() => setViewingProduct(product)}
                              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1 border border-slate-200 cursor-pointer"
                              title="View Details"
                            >
                              <span className="material-icons text-sm">
                                visibility
                              </span>
                              View Details
                            </button>

                            {/* Update Button */}
                            <Link
                              // onClick={() => startEditing(product)}
                              href={`/Admin/Product_management/ScratchEdit?id=${product._id}`}
                              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[#3a405a] bg-[#aec5eb]/30 hover:bg-[#aec5eb]/50 transition-colors flex items-center gap-1 border border-[#aec5eb]/50 cursor-pointer"
                              title="Update Product"
                            >
                              <span className="material-icons text-sm">
                                edit
                              </span>
                              Update
                            </Link>

                            {/* Delete Button */}
                            <button
                              onClick={() => setDeletingProduct(product)}
                              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors flex items-center gap-1 border border-rose-200 cursor-pointer"
                              title="Delete Product"
                            >
                              <span className="material-icons text-sm">
                                delete
                              </span>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Grid Cards View */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
              {sortedProducts.map((product) => (
                <div
                  key={product._id || product.title}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-[#aec5eb]/25 text-[#2f354b]">
                        {product.category || "Category"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-[#8cba80]/20 text-[#2d5724]">
                        {product.brand || "Brand"}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-[#3a405a] leading-snug">
                      {product.title}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {product.Description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">
                        Regular Price
                      </p>
                      <p className="text-sm font-extrabold text-slate-800">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-400">
                        Discount Price
                      </p>
                      <p className="text-sm font-extrabold text-emerald-600">
                        {product.discountPrice !== undefined &&
                        product.discountPrice !== null
                          ? `₹${Number(product.discountPrice).toLocaleString("en-IN")}`
                          : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setViewingProduct(product)}
                      className="py-2 px-1 rounded-xl text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center gap-1 border border-slate-200 cursor-pointer"
                    >
                      <span className="material-icons text-sm">visibility</span>
                      View
                    </button>
                    <button
                      onClick={() => startEditing(product)}
                      className="py-2 px-1 rounded-xl text-[11px] font-bold text-[#3a405a] bg-[#aec5eb]/30 hover:bg-[#aec5eb]/50 transition-colors flex items-center justify-center gap-1 border border-[#aec5eb]/50 cursor-pointer"
                    >
                      <span className="material-icons text-sm">edit</span>
                      Update
                    </button>
                    <button
                      onClick={() => setDeletingProduct(product)}
                      className="py-2 px-1 rounded-xl text-[11px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors flex items-center justify-center gap-1 border border-rose-200 cursor-pointer"
                    >
                      <span className="material-icons text-sm">delete</span>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {!productsLoading && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500 font-medium">
              Showing{" "}
              <span className="font-bold text-[#3a405a]">
                {sortedProducts.length}
              </span>{" "}
              items | Page{" "}
              <span className="font-bold text-[#3a405a]">{PageNumber}</span> of{" "}
              <span className="font-bold text-[#3a405a]">{totalPages}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Previous Button */}
              <button
                type="button"
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={PageNumber <= 1}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  PageNumber <= 1
                    ? "text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed opacity-60"
                    : "text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span className="material-icons text-sm">chevron_left</span>
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1 max-w-[180px] overflow-x-auto py-1">
                <button
                  type="button"
                  className="w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer bg-[#3a405a] text-white shadow-xs"
                >
                  {PageNumber}
                </button>
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() =>
                  setPageNumber((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={PageNumber >= totalPages}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  PageNumber >= totalPages
                    ? "text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed opacity-60"
                    : "text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                Next
                <span className="material-icons text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW DETAILS MODAL */}
      {viewingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-hidden">
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 space-y-5 relative max-h-[90vh] overflow-y-auto scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <style>{`
                            div::-webkit-scrollbar {
                                display: none !important;
                                width: 0 !important;
                                height: 0 !important;
                            }
                        `}</style>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="material-icons text-[#3a405a]">
                  inventory_2
                </span>
                <h3 className="text-lg font-extrabold text-[#3a405a]">
                  Product Full Specifications
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingProduct(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="material-icons text-xl">close</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Product ID
                </span>
                <span className="font-mono text-slate-600">
                  {viewingProduct._id}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Title
                </span>
                <h4 className="text-base font-extrabold text-[#3a405a]">
                  {viewingProduct.title}
                </h4>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {viewingProduct?.images?.length > 0 ? (
                  viewingProduct?.images.map((image, index) => (
                    <div
                      key={index}
                      className="w-full h-40 bg-slate-100 rounded-xl overflow-hidden"
                    >
                      <img
                        src={typeof image === "string" ? image : image?.url}
                        alt={`${viewingProduct.title} image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400">No images available</p>
                )}
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Description
                </span>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200 mt-1">
                  {viewingProduct.Description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Price
                  </span>
                  <span className="text-sm font-extrabold text-slate-800">
                    ₹{Number(viewingProduct.price).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Discount Price
                  </span>
                  <span className="text-sm font-extrabold text-emerald-600">
                    {viewingProduct.discountPrice !== undefined &&
                    viewingProduct.discountPrice !== null
                      ? `₹${Number(viewingProduct.discountPrice).toLocaleString("en-IN")}`
                      : "N/A"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Category
                  </span>
                  <span className="inline-block mt-1 px-3 py-1 rounded-lg font-bold bg-[#aec5eb]/30 text-[#2f354b]">
                    {viewingProduct.category || "Uncategorized"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Brand
                  </span>
                  <span className="inline-block mt-1 px-3 py-1 rounded-lg font-bold bg-[#8cba80]/30 text-[#2d5724]">
                    {viewingProduct.brand || "Generic"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Stock
                  </span>
                  <span className="font-bold text-slate-800">
                    {viewingProduct.stock ?? 0}
                  </span>
                </div>
                {/* <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Rating
                  </span>
                  <span className="font-bold text-amber-600 flex items-center gap-0.5">
                    <span className="material-icons text-sm text-amber-500">
                      star
                    </span>
                    {viewingProduct.rating ?? 0}
                  </span>
                </div> */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Status
                  </span>
                  <span
                    className={`font-bold ${viewingProduct.isActive ? "text-emerald-600" : "text-slate-400"}`}
                  >
                    {viewingProduct.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setViewingProduct(null)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE PRODUCT MODAL (UI ONLY) */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-hidden">
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 space-y-4 relative max-h-[90vh] overflow-y-auto scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <style>{`
                            div::-webkit-scrollbar {
                                display: none !important;
                                width: 0 !important;
                                height: 0 !important;
                            }
                        `}</style>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="material-icons text-[#3a405a]">edit</span>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Update Product Details
                </h3>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <span className="material-icons text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                  Product Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={editFormData.title}
                  onChange={handleEditChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                  Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="Description"
                  rows={3}
                  value={editFormData.Description}
                  onChange={handleEditChange}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                    Price (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={editFormData.price}
                    onChange={handleEditChange}
                    required
                    min={0}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                    Discount Price (₹)
                  </label>
                  <input
                    type="number"
                    name="discountPrice"
                    value={editFormData.discountPrice}
                    onChange={handleEditChange}
                    min={0}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={editFormData.category}
                    onChange={handleEditChange}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                    Brand <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={editFormData.brand}
                    onChange={handleEditChange}
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-[#3a405a] mb-1 uppercase tracking-wide">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={editFormData.stock}
                    onChange={handleEditChange}
                    min={0}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 outline-none transition-all"
                  />
                </div>
                <div className="pt-5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-[#3a405a]">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={editFormData.isActive}
                      onChange={handleEditChange}
                      className="w-4 h-4 rounded text-[#3a405a] accent-[#3a405a]"
                    />
                    <span>Product Active</span>
                  </label>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-semibold text-gray-700">
                    Product Images
                  </label>

                  <span className="text-xs text-gray-500">
                    {editFormData.images.length} selected
                  </span>
                </div>

                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition">
                  <span className="material-icons text-3xl text-gray-400">
                    cloud_upload
                  </span>

                  <span className="mt-1 text-sm text-gray-600">
                    Select product images
                  </span>

                  <span className="text-xs text-gray-400">PNG, JPG, JPEG</span>

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleEditImageChange}
                    className="hidden"
                  />
                </label>

                {editFormData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                    {editFormData.images.map((image, index) => {
                      const imageSrc = image?.file
                        ? URL.createObjectURL(image.file)
                        : image instanceof File
                          ? URL.createObjectURL(image)
                          : image?.url || image;

                      return (
                        <div
                          key={index}
                          className="relative group overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                        >
                          <img
                            src={imageSrc}
                            alt={`Product ${index + 1}`}
                            className="w-full h-28 object-cover"
                          />

                          <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md">
                            {index + 1}
                          </div>

                          <label
                            className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer shadow-md"
                            title="Replace Image"
                          >
                            <span className="material-icons text-sm">edit</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleReplaceImage(index, e.target.files[0]);
                                }
                              }}
                              className="hidden"
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => removeEditImage(index)}
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-md"
                          >
                            <span className="material-icons text-sm">
                              close
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-[#3a405a] border border-slate-200 hover:bg-slate-50 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isUploading ? "Uploading Images..." : "Save Product Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL (UI ONLY) */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#222636]/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 sm:p-8 space-y-6 text-center relative overflow-hidden">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center mx-auto shadow-xs">
              <span className="material-icons text-3xl">delete_forever</span>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-[#3a405a]">
                Are you sure you want to delete this product?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Product:{" "}
                <span className="font-bold text-slate-700">
                  "{deletingProduct.title}"
                </span>{" "}
                ({deletingProduct.brand || "Brand"} — ₹
                {Number(deletingProduct.price).toLocaleString("en-IN")})
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span className="material-icons text-base">delete</span>
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
