"use client";

import { useState, useEffect, Suspense } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Fetch_Individual_Products, updateProduct } from "../../../API/page";
import { useSearchParams } from "next/navigation";
import { checkAuth, Add_To_Cart, Get_Cart } from "../../../API/page";
import { useRouter } from "next/navigation";
import axios from "axios";

function EditProductForm() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id");
  const [formData, setFormData] = useState({
    title: "",
    Description: "",
    price: "",
    discountPrice: "",
    category: "",
    brand: "",
    stock: "",
    rating: "",
    Number_of_Reviews: "",
  });
  const [Image, setImage] = useState([]);
  const [categories, setCategories] = useState([]);

  const Fetch_Categories = async () => {
    try {
      const response = await axios.get(
        "https://urbenmart-backend.onrender.com/admin_managements/Get_category",
        {
          withCredentials: true,
        },
      );
      console.log("Fetched Categories:", response);
      setCategories(response.data.data);
    } catch (error) {
      console.log("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    Fetch_Categories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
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
  const {
    data: productsResponse,
    isLoading: productsLoading,
    isError: productsFetchError,
    error: productsErrorObj,
  } = useQuery({
    queryKey: ["products", id],
    queryFn: () => Fetch_Individual_Products(id),
    // enabled: isAuthorized && !initialProducts,
  });
  console.log("Auth Data:", authData);

  useEffect(() => {
    if (!authLoading && (authError || !authData?.user)) {
      router.push("/User_Profile/Login");
    }

    console.table("User data : ", authData);
  }, [authData, authLoading, authError, router]);

  const isAuthorized =
    authData?.user?.role === "user" ||
    authData?.user?.role === "super_admin" ||
    authData?.user?.role === "admin";

  const handleImage_Change = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const uploadedImage = await handleFileUpload(file);

      console.log("Uploaded:", uploadedImage);
      const image = {
        file: file,
        preview: URL.createObjectURL(file),
        url: uploadedImage.url,
        public_id: uploadedImage.public_id,
        delete_token: uploadedImage.delete_token,
      };
      setImage((previous_image) => [...previous_image, image]);
      console.table(Image);
    }
  };

  console.log(productsResponse?.data[0]);
  useEffect(() => {
    // if (productsResponse?.data[0]?.length > 0) {

    // const product = productsResponse?.data[0];

    setFormData({
      title: productsResponse?.data[0]?.title || "",
      Description: productsResponse?.data[0]?.Description || "",
      price: productsResponse?.data[0]?.price || "",
      discountPrice: productsResponse?.data[0]?.discountPrice || "",
      category: productsResponse?.data[0]?.category || "",
      brand: productsResponse?.data[0]?.brand || "",
      stock: productsResponse?.data[0]?.stock || "",
      rating: productsResponse?.data[0]?.rating || 0,
      Number_of_Reviews: productsResponse?.data[0]?.Number_of_Reviews || 0,
    });

    setImage(productsResponse?.data[0]?.images || []);
    // }
  }, [productsResponse]);

  const updateMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: (data) => {
      console.log("Product updated successfully:", data);
      alert("Product updated successfully!");
    },
    onError: (error) => {
      console.error("Error updating product:", error);
    },
  });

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
      console.log("Cloudinary Error Response:", result);
      throw new Error(result?.error?.message || "Image upload failed");
    }

    return {
      url: result.secure_url,
      public_id: result.public_id,
      delete_token: result.delete_token,
    };
  };

  const DeleteImage = async (image, targetIndex) => {
    if (image?.delete_token) {
      console.log("DELETE TOKEN:", image.delete_token);
      try {
        await DeleteCloudinaryImage(image.delete_token);
        console.log("Image deleted successfully");
      } catch (error) {
        console.error("Delete failed:", error);
      }
    } else {
      console.log("No delete_token present; removing image from list.");
    }

    setImage((prev) =>
      prev.filter((item, index) => {
        if (targetIndex !== undefined) return index !== targetIndex;
        return item !== image;
      }),
    );
  };

  const DeleteCloudinaryImage = async (delete_token) => {
    if (!delete_token) return;

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dvoirnqw7/delete_by_token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: delete_token,
          }),
        },
      );

      const result = await res.json();

      if (!res.ok) {
        console.log("Cloudinary Delete Error:", result);

        console.log(result?.error?.message || "Image delete failed");
      }

      console.log("Cloudinary Delete Result:", result);

      return result;
    } catch (error) {
      alert("Cloudinary delete error:", error);
      throw error;
    }
  };
  // if (productsFetchError) {
  //     return (
  //         <div>
  //             Error: {productsErrorObj.message}
  //         </div>
  //     );
  // }
  // console.table(Error_Fetch_Details);
  useEffect(() => {
    if (!authLoading && !isAuthorized) {
      alert("You are not authorized to access this page.");
      router.push("/User_Profile/Login");
    }
  }, [authLoading, isAuthorized, router]);
  if (authLoading || !isAuthorized) return null;
  // Restricted Access UI for non-admin users
  if (!isAuthorized) {
    alert("You are not authorized to access this page.");
    router.push("/User_Profile/Login");
    return null; // Prevent rendering the form for unauthorized users
  }
  if (authLoading) return <p>Loading...</p>;
  if (productsFetchError) return <p>Error fetching products!</p>;
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
        <p className="text-[#3a405a] font-medium text-sm">Loading...</p>
      </div>
    );
  }
  if (productsLoading) {
    return <div>Loading...</div>;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    console.table(formData);
    // const imageUrls = Image.map((image) => image.url);
    // console.log(imageUrls);
    const localImages = Image.filter((image) => image.file);

    console.log(localImages);
    console.table("Form Data:", formData);

    updateMutation.mutate({
      id,
      data: {
        ...formData,
        images: Image.map((img) => ({
          url: img.url,
          public_id: img.public_id,
        })),
      },
    });
  };

  // const DeleteImage = async (e) => {
  //     e.preventDefault();
  //     try {
  //         console.log("Image to delete:", image);

  //         console.log("Public ID:", image.public_id);
  //         console.log("Image ID:", image._id);

  //     } catch (error) {
  //         console.error(error);
  //     }
  // }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-5">
          <h1 className="text-2xl font-bold text-gray-800">Update Product</h1>
          <p className="mt-1 text-sm text-gray-500">Product ID: {id}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Product Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Product Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter product title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description
            </label>
            <textarea
              name="Description"
              value={formData.Description}
              onChange={handleChange}
              rows="4"
              className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter product description"
            />
          </div>

          {/* Price & Discount */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Price
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Enter price"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Discount Price
              </label>
              <input
                type="number"
                name="discountPrice"
                value={formData.discountPrice}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Enter discount price"
              />
            </div>
          </div>

          {/* Category & Brand */}
          {/* Category & Brand */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Category Dropdown */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select Category</option>
                <option value="cloths">Cloths</option>
                <option value="footware">Footwear</option>
                <option value="electronics">Electronics</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>

            {/* Brand Dropdown */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Brand
              </label>

              <select
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select Brand</option>
                <option value="Samsung">Samsung</option>
                <option value="Apple">Apple</option>
                <option value="Nike">Nike</option>
                <option value="Adidas">Adidas</option>
                <option value="Puma">Puma</option>
                <option value="Sony">Sony</option>
              </select>
            </div>
          </div>

          {/* Stock */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Stock
            </label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Enter stock quantity"
            />
          </div>

          {/* Existing Images */}
          <div>
            <label className="mb-3 block text-sm font-semibold text-gray-700">
              Product Images
            </label>

            <div className="grid grid-cols-2 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-3">
              {Image.map((img, index) => (
                <div
                  key={index}
                  className="relative rounded-lg border border-gray-200 bg-white p-2"
                >
                  <img
                    src={img?.url || img?.preview}
                    alt={`Product ${index + 1}`}
                    className="h-32 w-full rounded-md object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => DeleteImage(img, index)}
                    className="mt-2 w-full rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                  >
                    Delete Image
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Upload Image */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Add New Product Images
            </label>
            <input
              type="file"
              name="image1"
              onChange={handleImage_Change}
              className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-600 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          {/* Submit */}
          <div className="border-t border-gray-200 pt-5">
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
            >
              Update Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditProduct() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EditProductForm />
    </Suspense>
  );
}
