"use client";
import axios from "axios";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { checkAuth, Confirm_Order } from "../API/page";
import Restricted_Access from "../Restricted_Access/page";

export default function Order_Confirm({
    product,
    user,
    address,
    onClose,
    onConfirmOrder,
}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [paymentType, setPaymentType] = useState("COD");

    const {
        data: user_auth,
        isLoading: authLoading,
        isError: errorAuth,
    } = useQuery({
        queryKey: ["check_auth"],
        queryFn: checkAuth,
        retry: false,
    });

    // Wire up the actual mutation to place an order
    const {
        mutate,
        isPending,
        isError,
        error: mutationError,
    } = useMutation({
        mutationFn: Confirm_Order,

        onSuccess: (data) => {
            console.log("Order inserted successfully:", data);

            queryClient.invalidateQueries({ queryKey: ["myOrders"] });
            queryClient.invalidateQueries({ queryKey: ["adminOrders"] });

            if (onConfirmOrder) onConfirmOrder(data);

            router.push("/My_Orders");
        },

        onError: (error) => {
            console.error(
                "ORDER INSERT ERROR:",
                error.response?.data || error.message
            );
        },
    });

    if (authLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <p className="text-white font-medium">Checking authentication…</p>
            </div>
        );
    }

    if (errorAuth || !user_auth?.user) {
        return <Restricted_Access />;
    }

    if (!product) return null;

    const finalPrice =
        product.discountPrice > 0 && product.discountPrice < product.price
            ? product.discountPrice
            : product.price;


    const onConfirmOrder_Product = async () => {
        const quantity = product.quantity ?? 1;

        const totalAmount = finalPrice * quantity;

        if (paymentType === "UPI") {
            try {
                // 1. Create Razorpay order from backend
                const { data } = await axios.post(
                    "http://localhost:5000/Order/orders",
                    {
                        productId: product._id,
                        quantity: Number(quantity),
                    },
                    {
                        withCredentials: true,
                    }
                );

                if (!window.Razorpay) {
                    console.error("Razorpay SDK is not loaded");
                    return;
                }

                // 2. Razorpay checkout options
                const options = {
                    key: "rzp_test_TuYz1KFMlFyQPa",

                    amount: data.data.amount,
                    currency: data.data.currency,

                    name: "Your Store",
                    description: product.title,

                    order_id: data.data.id,

                    handler: async (response) => {
                        try {
                            // 3. Verify payment AND save order
                            const verification = await axios.post(
                                "http://localhost:5000/Order/verify",
                                {
                                    ...response,

                                    productId: product._id,
                                    quantity,
                                    size: product.selectedSize || null,
                                    Address: address,
                                },
                                {
                                    withCredentials: true,
                                }
                            );

                            // 4. Successful verification and order insertion
                            if (verification.data.success) {
                                console.log(
                                    "Order placed successfully",
                                    verification.data
                                );

                                onClose();
                            }

                        } catch (error) {
                            console.error(
                                "Payment verification failed:",
                                error.response?.data || error.message
                            );
                            console.log("Status:", error.response?.status);

                            console.log("Backend Error:", error.response?.data);

                            console.log("Full Error:", error);

                        }
                    },

                    theme: {
                        color: "#96fff6",
                    },
                };

                // 5. Open Razorpay
                const razorpay = new window.Razorpay(options);

                razorpay.on("payment.failed", (response) => {
                    console.loh(
                        "Payment failed:",
                        response.error
                    );
                });

                razorpay.open();

            } catch (error) {
                console.log(
                    "Payment initialization failed:",
                    error.response?.data || error.message
                );
            }

            return;
        }

        // Cash on Delivery
        if (paymentType === "COD") {
            const orderPayload = {
                productId: product._id,
                quantity,
                size: product.selectedSize || null,
                Address: address,
                paymentType: "COD",
                paymentStatus: "Pending",
                orderStatus: "Placed",
                totalAmount,
            };

            mutate(orderPayload);
        }
    };


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-800">
                        Confirm Your Order
                    </h2>

                    <button
                        onClick={onClose}
                        className="text-2xl text-slate-500 hover:text-red-500"
                    >
                        &times;
                    </button>
                </div>

                {/* Product Details */}
                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <h3 className="font-semibold text-slate-800">
                        {product.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        {product.Description}
                    </p>

                    <p className="mt-2 text-lg font-bold text-emerald-700">
                        ₹{finalPrice} &times; {product.quantity ?? 1} = ₹{finalPrice * (product.quantity ?? 1)}
                    </p>
                </div>

                {/* Delivery Address */}
                <div className="mt-4">
                    <h3 className="font-semibold text-slate-800">
                        Delivery Address
                    </h3>

                    <p className="mt-2 text-sm text-slate-600">
                        {address?.street || ""}
                    </p>

                    <p className="text-sm text-slate-600">
                        {address?.city || ""}, {address?.state || ""} -{" "}
                        {address?.pincode || ""}
                    </p>
                </div>

                {/* Payment Type */}
                <div className="mt-5">
                    <h3 className="mb-3 font-semibold text-slate-800">
                        Select Payment Method
                    </h3>

                    <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:border-emerald-600">
                        <input
                            type="radio"
                            name="payment"
                            value="COD"
                            checked={paymentType === "COD"}
                            onChange={(e) => setPaymentType(e.target.value)}
                        />

                        <span className="material-icons text-emerald-700">
                            payments
                        </span>

                        <span className="text-sm font-medium">
                            Cash on Delivery
                        </span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:border-emerald-600">
                        <input
                            type="radio"
                            name="payment"
                            value="UPI"
                            checked={paymentType === "UPI"}
                            onChange={(e) => setPaymentType(e.target.value)}
                        />

                        <span className="material-icons text-blue-600">
                            credit_card
                        </span>

                        <span className="text-sm font-medium">
                            UPI / Online Payment
                        </span>
                    </label>

                    {paymentType === "UPI" && (
                        <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
                            UPI orders will be marked as <strong>Pending</strong> until payment is verified.
                        </p>
                    )}
                </div>

                {/* Mutation Error */}
                {isError && (
                    <p className="mt-3 text-sm text-red-600">
                        {mutationError?.message || "Something went wrong. Please try again."}
                    </p>
                )}

                {/* Actions */}
                <div className="mt-6 flex gap-3">
                    <button
                        onClick={onClose}
                        disabled={isPending}
                        className="w-1/2 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirmOrder_Product}
                        disabled={isPending}
                        className="w-1/2 rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isPending ? "Placing…" : "Confirm Order"}
                    </button>
                </div>

            </div>
        </div>
    );
}