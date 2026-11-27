
"use client";

import { useState } from "react";
import axios from "axios";
import { getCategories } from "../../../API/page"
import { QueryClient, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import Link from "next/link";

import { useMutation } from "@tanstack/react-query";
import { Add_Products } from "../../../API/page";

const page = () => {
    const [formData, setFormData] = useState({
        title: "",
        Description: "",
        price: "",
        discountPrice: "",
        category: "",
        brand: "",
        stock: "",
        images: [],
        isActive: false,
    });


    const [errors, setErrors] = useState({});

    // Handle normal input changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Handle image file selection
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);

        setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...files],
        }));

        // Allow selecting the same file again
        e.target.value = "";
    };

    // Remove selected image
    const removeImageInput = (index) => {
        setFormData((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = "Title is required";
        }

        if (!formData.Description.trim()) {
            newErrors.Description = "Description is required";
        }

        if (
            formData.price === "" ||
            Number(formData.price) <= 0
        ) {
            newErrors.price = "Enter a valid price";
        }

        if (
            formData.discountPrice !== "" &&
            Number(formData.discountPrice) < 0
        ) {
            newErrors.discountPrice = "Enter a valid discount price";
        }

        if (
            formData.discountPrice !== "" &&
            Number(formData.discountPrice) > Number(formData.price)
        ) {
            newErrors.discountPrice =
                "Discount price cannot be greater than price";
        }

        if (!formData.category.trim()) {
            newErrors.category = "Category is required";
        }

        if (formData.stock === "" || Number(formData.stock) < 0) {
            newErrors.stock = "Enter valid stock";
        }

        // Validate image files
        if (formData.images.length === 0) {
            newErrors.images = "At least one image is required";
        }

        if (
            formData.images.some(
                (image) =>
                    !image.type.startsWith("image/")
            )
        ) {
            newErrors.images = "Only image files are allowed";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleFileUpload = async (file) => {
        const data = new FormData();

        data.append("file", file);
        data.append("upload_preset", "DishImages");

        const res = await fetch(
            "https://api.cloudinary.com/v1_1/dvoirnqw7/image/upload",
            {
                method: "POST",
                body: data
            }
        );

        const result = await res.json();

        if (!res.ok) {
            console.error("Cloudinary Upload Error:", result);
            alert("Image Upload Error: " + (result?.error?.message || "Image upload failed"));
            throw new Error(result?.error?.message || "Image upload failed");
        }

        console.log("Deleted token image : ", result.delete_token)

        return {
            url: result.secure_url,
            public_id: result.public_id,
            delete_token: result.delete_token
        };
    };

    const { mutate: Add_Products_add, isPending: Add_Products_Pending, isError: Add_Products_Error, error: error_products, isSuccess: Add_Products_Success } = useMutation({
        mutationFn: Add_Products,
        onSuccess: (data, id) => {
            console.log("Product Added:", data);
        },
        onError: (error) => {
            console.log(
                "Product Error:",
                error.response?.data || error.message
            );
        },
    })

    if (error_products) {
        if (error_products?.response?.status === 400) {
            return alert(error_products?.response?.data?.message);
        }
        if (error_products?.response?.status === 404) {
            return alert("Not Found");
        }
        if (error_products?.response?.status === 400) {
            return alert(error_products?.response?.data?.message);
        }
        if (error_products?.response?.status === 201) {
            return alert("Products Added Successfully");
        }
    }

    const InsertProduct_Data_by_admin = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            // Upload all images to Cloudinary
            const imageData = [];

            for (const image of formData.images) {
                const result = await handleFileUpload(image);

                imageData.push({
                    url: result.url,
                    delete_token: result.delete_token,
                    public_id: result.public_id
                });
            }

            // Product data
            const data = {
                title: formData.title,
                Description: formData.Description,
                price: Number(formData.price),
                discountPrice:
                    formData.discountPrice === ""
                        ? 0
                        : Number(formData.discountPrice),
                category: formData.category,
                brand: formData.brand,
                stock: Number(formData.stock),
                isActive: formData.isActive,
                images: imageData
            };

            console.log(data)
            // Store only Cloudinary URLs in MongoDB
            Add_Products_add(data);

            // setFormData({
            //     title: "",
            //     Description: "",
            //     price: "",
            //     discountPrice: "",
            //     category: "",
            //     brand: "",
            //     stock: "",
            //     images: [],
            //     isActive: false,
            // })
        } catch (error) {
            console.error("Image Upload Error:", error.message);
        }
    };



    //fetch Products Category
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["ProductCategories"],
        queryFn: getCategories
    })
    if (error?.response?.status === 400) {
        return alert("Category Validation Error: Category Name and Brand Name must be between 3 and 40 characters");
    }
    if (error?.response?.status === 404) {
        return alert("Category Not Found: No categories available");
    }
    if (error?.response?.status === 500) {
        return alert("Server Error: Please try again later");
    }
    if (error?.response?.status === 409) {
        return alert("Category already existed (duplilcate data)");
    }
    if (error?.response?.status === 400) {
        return alert("Category not added");
    }

    const [DisplayCategory, setDisplayCategory] = useState([]);

    useEffect(() => {
        if (data?.data) {
            setDisplayCategory(data?.data);
        }
        // console.log("Data : ",)
        // console.log("Category Data:", data?.data);
        // console.log("Is Array:", Array.isArray(data?.data));
    }, [data]);

    // console.log("Category Data:", data?.data);


    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-8">

                <h2 className="text-xl font-extrabold text-[#3a405a] mb-6">
                    Add Product
                </h2>

                <form
                    onSubmit={InsertProduct_Data_by_admin}
                    className="space-y-5"
                >

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-1">
                            Product Title
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter product title"
                            className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                        />

                        {errors.title && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-1">
                            Description
                        </label>

                        <textarea
                            name="Description"
                            value={formData.Description}
                            onChange={handleChange}
                            placeholder="Enter product description"
                            rows={4}
                            className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                        />

                        {errors.Description && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.Description}
                            </p>
                        )}
                    </div>

                    {/* Price and Discount */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">
                                Price
                            </label>

                            <input
                                type="number"
                                name="price"
                                min="0"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="Enter price"
                                className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                            />

                            {errors.price && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.price}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">
                                Discount Price
                            </label>

                            <input
                                type="number"
                                name="discountPrice"
                                min="0"
                                value={formData.discountPrice}
                                onChange={handleChange}
                                placeholder="Enter discount price"
                                className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                            />

                            {errors.discountPrice && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.discountPrice}
                                </p>
                            )}
                        </div>

                    </div>

                    {/* Category and Brand */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        {/* Category Dropdown */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">
                                Category
                            </label>

                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                            >
                                <option value="">Select Category</option>

                                {DisplayCategory?.map((category, index) => (
                                    <option
                                        key={index}
                                        value={category?.Categories_name}
                                    >
                                        {category?.Categories_name}
                                    </option>
                                ))}
                            </select>

                            {/* {errors.category && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.category}
                                </p>
                            )} */}
                        </div>

                        {/* Brand Dropdown */}
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-1">
                                Brand
                            </label>

                            <select
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                            >
                                <option value="">Select Brand</option>

                                {DisplayCategory?.map((category, index) => (
                                    <option
                                        key={index}
                                        value={category?.Brand_Name}
                                    >
                                        {category?.Brand_Name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <Link
                            href="/Admin/Category_Management"
                            className="text-sm text-blue-600 hover:underline font-semibold"
                        >
                            + Add Category
                        </Link>
                    </div>

                    {/* Stock */}
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-1">
                            Stock
                        </label>

                        <input
                            type="number"
                            name="stock"
                            min="0"
                            value={formData.stock}
                            onChange={handleChange}
                            placeholder="Enter stock quantity"
                            className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#aec5eb]"
                        />

                        {errors.stock && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.stock}
                            </p>
                        )}
                    </div>

                    {/* Product Images */}
                    <div>
                        <label className="block text-sm font-bold text-slate-600 mb-2">
                            Product Images
                        </label>

                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageChange}
                            className="w-full border border-slate-200 rounded-xl p-3 text-sm"
                        />

                        <p className="text-xs text-slate-500 mt-1">
                            Select one or multiple product images
                        </p>

                        <div className="space-y-3 mt-3">

                            {formData.images.map((image, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between gap-2 border border-slate-200 rounded-xl p-3"
                                >

                                    <span className="text-sm text-slate-600 truncate">
                                        {image.name}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeImageInput(index)
                                        }
                                        className="px-3 py-2 rounded-xl bg-red-50 text-red-500"
                                    >
                                        <span className="material-icons text-sm">
                                            delete
                                        </span>
                                    </button>

                                </div>
                            ))}

                            {/* Image Preview */}
                            {formData.images.length > 0 && (
                                <div className="mt-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="text-sm font-semibold text-gray-700">
                                            Selected Images
                                        </h3>

                                        <span className="text-xs text-gray-500">
                                            {formData.images.length} image
                                            {formData.images.length > 1 ? "s" : ""}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                        {formData.images.map((image, index) => (
                                            <div
                                                key={index}
                                                className="relative group overflow-hidden rounded-xl border border-gray-200 bg-gray-50 shadow-sm"
                                            >
                                                <img
                                                    src={URL.createObjectURL(image)}
                                                    alt={`Selected ${index + 1}`}
                                                    className="w-full h-32 object-cover"
                                                />

                                                {/* Image number */}
                                                <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md">
                                                    {index + 1}
                                                </div>

                                                {/* Remove button */}
                                                <button
                                                    type="button"
                                                    onClick={() => removeImageInput(index)}
                                                    className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                                >
                                                    <span className="material-icons text-sm">
                                                        close
                                                    </span>
                                                </button>

                                                {/* File name */}
                                                <div className="px-2 py-2">
                                                    <p className="text-xs text-gray-600 truncate">
                                                        {image.name}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}


                                    </div>
                                </div>
                            )}

                        </div>

                        {errors.images && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.images}
                            </p>
                        )}

                    </div>

                    {/* Active Status */}
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-600">

                        <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                        />

                        Active Product

                    </label>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-[#3a405a] text-white font-bold text-sm hover:opacity-90 transition"
                    >
                        Add Product
                    </button>

                </form>

            </div>
        </div>
    );
};

export default page;