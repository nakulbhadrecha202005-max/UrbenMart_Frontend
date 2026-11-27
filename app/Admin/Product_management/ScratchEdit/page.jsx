"use client";

import { useState, useEffect, Suspense } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Fetch_Individual_Products, updateProduct } from "../../../API/page"
import { useSearchParams } from "next/navigation";

function EditProductForm() {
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

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value,
        });
    };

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
            }
            setImage((previous_image) => [
                ...previous_image, image
            ]);
            console.table(Image)

        }
    }

    const { data: productsResponse, isLoading: productsLoading, isError: productsFetchError, error: productsErrorObj } = useQuery({
        queryKey: ['products', id],
        queryFn: () => Fetch_Individual_Products(id),
        // enabled: isAuthorized && !initialProducts,
    });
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
        },
        onError: (error) => {
            console.error("Error updating product:", error);
        },
    });

    if (productsLoading) {
        return <div>Loading...</div>;
    }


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
            }
        );

        const result = await res.json();

        if (!res.ok) {
            console.log("Cloudinary Error Response:", result);
            throw new Error(
                result?.error?.message || "Image upload failed"
            );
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
            })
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
                }
            );

            const result = await res.json();

            if (!res.ok) {
                console.log("Cloudinary Delete Error:", result);

                console.log(
                    result?.error?.message || "Image delete failed"
                );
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
    const handleSubmit = (e) => {
        e.preventDefault();
        console.table(formData)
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
        <div className="max-w-3xl mx-auto p-6">

            <h1 className="text-2xl font-bold mb-6">
                Update Product
            </h1>

            <h1>Update Product</h1>

            <p>Product ID: {id}</p>

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                {/* Title */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Product Title
                    </label>

                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter product title"
                    />
                </div>


                {/* Description */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Description
                    </label>

                    <textarea
                        name="Description"
                        value={formData.Description}
                        onChange={handleChange}
                        rows="5"
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter product description"
                    />
                </div>


                {/* Price */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Price
                    </label>

                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter price"
                    />
                </div>


                {/* Discount Price */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Discount Price
                    </label>

                    <input
                        type="number"
                        name="discountPrice"
                        value={formData.discountPrice}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter discount price"
                    />
                </div>


                {/* Category */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Category
                    </label>

                    <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter category"
                    />
                </div>


                {/* Brand */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Brand
                    </label>

                    <input
                        type="text"
                        name="brand"
                        value={formData.brand}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter brand"
                    />
                </div>


                {/* Stock */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Stock
                    </label>

                    <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter stock"
                    />
                </div>

                <div>
                    <div className="w-full border rounded-lg px-4 py-2">
                        {Image.map((img, index) => (
                            <div key={index}>
                                <img
                                    src={img?.url || img?.preview}
                                    alt={`Product ${index + 1}`}
                                    className="w-32 h-32 object-cover rounded-lg"
                                /><button type="button" onClick={() => DeleteImage(img, index)}>Delete</button>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Image 1 */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Image 1 URL
                    </label>

                    <input
                        type="file"
                        name="image1"
                        value={formData.image1}
                        onChange={handleImage_Change}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter image URL"
                    />
                </div>


                {/* Rating */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Rating
                    </label>

                    <input
                        type="number"
                        name="rating"
                        value={formData?.rating || 0}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter rating"
                    />
                </div>


                {/* Number of Reviews */}
                <div>
                    <label className="block mb-2 font-semibold">
                        Number of Reviews
                    </label>

                    <input
                        type="number"
                        name="Number_of_Reviews"
                        value={formData.Number_of_Reviews || 0}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2"
                        placeholder="Enter number of reviews"
                    />
                </div>


                {/* Submit */}
                <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Update Product
                </button>

            </form>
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