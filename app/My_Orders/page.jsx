"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkAuth, Get_User_Orders, Customer_Update_Order } from "../API/page";

// ─── Status badge helpers ────────────────────────────────────────────────────
function orderStatusClass(status) {
    switch (status) {
        case "Placed":     return "bg-blue-50 text-blue-700";
        case "Confirmed":  return "bg-indigo-50 text-indigo-700";
        case "Shipped":    return "bg-amber-50 text-amber-700";
        case "Delivered":  return "bg-green-50 text-green-700";
        case "Cancelled":  return "bg-red-50 text-red-700";
        default:           return "bg-slate-50 text-slate-600";
    }
}

function paymentStatusClass(status) {
    switch (status) {
        case "Paid":    return "bg-green-50 text-green-700";
        case "Failed":  return "bg-red-50 text-red-700";
        default:        return "bg-amber-50 text-amber-700";
    }
}

const CANCELLABLE_STATUSES = ["Placed", "Confirmed"];

export default function My_Orders() {
    const router = useRouter();
    const queryClient = useQueryClient();

    // ── Auth ─────────────────────────────────────────────────────────────────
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

    const user = authData?.user || null;
    const isLoggedIn = !!user;

    // ── Fetch current user's orders ──────────────────────────────────────────
    const {
        data: ordersData,
        isLoading: ordersLoading,
        isError: ordersError,
        error: ordersFetchError,
    } = useQuery({
        queryKey: ["myOrders"],
        queryFn: Get_User_Orders,
        enabled: isLoggedIn,
    });

    const orders = Array.isArray(ordersData?.data) ? ordersData.data : [];

    // ── Address-edit modal state ─────────────────────────────────────────────
    const [editingOrder, setEditingOrder] = useState(null);
    const [addressForm, setAddressForm] = useState({
        street: "", city: "", state: "", country: "", pincode: "", mobileNo: "",
    });
    const [editError, setEditError] = useState("");
    const [editSuccess, setEditSuccess] = useState("");

    // ── Cancel confirm state ─────────────────────────────────────────────────
    const [cancellingOrder, setCancellingOrder] = useState(null);
    const [cancelError, setCancelError] = useState("");
    const [cancelResult, setCancelResult] = useState(null); // stores API response

    // ── Update mutation (address) ────────────────────────────────────────────
    const { mutate: doAddressUpdate, isPending: addressUpdating } = useMutation({
        mutationFn: Customer_Update_Order,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["myOrders"] });
            setEditSuccess("Address updated successfully.");
            setEditError("");
            setTimeout(() => {
                setEditingOrder(null);
                setEditSuccess("");
            }, 1200);
        },
        onError: (err) => {
            setEditError(err?.message || "Failed to update address");
        },
    });

    // ── Cancel mutation ──────────────────────────────────────────────────────
    const { mutate: doCancel, isPending: cancelling } = useMutation({
        mutationFn: Customer_Update_Order,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["myOrders"] });
            setCancelResult(data);
            setCancelError("");
        },
        onError: (err) => {
            setCancelError(err?.message || "Failed to cancel order");
        },
    });

    // ── Handlers ─────────────────────────────────────────────────────────────
    function openEditAddress(order) {
        setEditingOrder(order);
        setEditError("");
        setEditSuccess("");
        setAddressForm({
            street:   order.Address?.street   || "",
            city:     order.Address?.city     || "",
            state:    order.Address?.state    || "",
            country:  order.Address?.country  || "",
            pincode:  order.Address?.pincode  || "",
            mobileNo: order.Address?.mobileNo || "",
        });
    }

    function handleAddressChange(e) {
        const { name, value } = e.target;
        setAddressForm((prev) => ({ ...prev, [name]: value }));
    }

    function handleAddressSubmit(e) {
        e.preventDefault();
        if (!editingOrder) return;
        doAddressUpdate({ id: editingOrder._id, data: { Address: addressForm } });
    }

    function openCancel(order) {
        setCancellingOrder(order);
        setCancelError("");
        setCancelResult(null);
    }

    function confirmCancel() {
        if (!cancellingOrder) return;
        doCancel({ id: cancellingOrder._id, data: { orderStatus: "Cancelled" } });
    }

    // ── Loading ───────────────────────────────────────────────────────────────
    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <p className="text-[#3a405a] font-medium text-sm">Loading your orders…</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-4xl space-y-6">

                {/* Header */}
                <div>
                    <p className="text-sm font-semibold text-[#6d3d14]">MY ACCOUNT</p>
                    <h1 className="mt-1 text-2xl font-extrabold text-[#3a405a] sm:text-3xl">My Orders</h1>
                    <p className="mt-2 text-sm text-slate-500">Track and manage your recent purchases.</p>
                </div>

                {/* Orders fetch error */}
                {ordersError && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 flex items-center gap-2">
                        <span className="material-icons text-base">error_outline</span>
                        {ordersFetchError?.message || "Failed to load your orders. Please try again."}
                    </div>
                )}

                {/* Loading */}
                {ordersLoading && (
                    <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
                        <span className="material-icons text-4xl text-slate-300 animate-spin">sync</span>
                        <p className="mt-2 text-sm font-semibold text-slate-500">Loading your orders…</p>
                    </div>
                )}

                {/* Empty state */}
                {!ordersLoading && !ordersError && orders.length === 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white py-20 flex flex-col items-center justify-center text-center">
                        <span className="material-icons text-6xl text-slate-200">shopping_bag</span>
                        <h2 className="mt-4 text-xl font-bold text-slate-700">No orders yet</h2>
                        <p className="mt-2 text-sm text-slate-500 max-w-xs">
                            You haven&apos;t placed any orders. Start exploring our products!
                        </p>
                        <Link
                            href="/Components/Home"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3a405a] px-6 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity"
                        >
                            <span className="material-icons text-base">storefront</span>
                            Shop Now
                        </Link>
                    </div>
                )}

                {/* Order cards */}
                {!ordersLoading && !ordersError && orders.length > 0 && (
                    <div className="space-y-4">
                        {orders.map((order) => {
                            const productId = order.productId?._id || order.productId;
                            const isCancellable = CANCELLABLE_STATUSES.includes(order.orderStatus);
                            const nonEditableAddress = ["Shipped", "Delivered", "Cancelled"].includes(order.orderStatus);

                            return (
                                <div
                                    key={order._id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    {/* Card header row */}
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                            {/* Product image if available */}
                                            {order.productId?.images?.[0]?.url && (
                                                <img
                                                    src={order.productId.images[0].url}
                                                    alt={order.productId?.title}
                                                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                                                />
                                            )}
                                            <div>
                                                <p className="font-bold text-slate-800 text-sm">
                                                    {order.productId?.title || "Product"}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    Qty: {order.quantity} &nbsp;·&nbsp; ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-0.5">
                                                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                                                        day: "numeric", month: "short", year: "numeric",
                                                    })}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Badges */}
                                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                                            <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${orderStatusClass(order.orderStatus)}`}>
                                                {order.orderStatus}
                                            </span>
                                            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${paymentStatusClass(order.paymentStatus)}`}>
                                                {order.paymentType} · {order.paymentStatus}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
                                        <span className="font-semibold text-slate-700">Delivery: </span>
                                        {order.Address?.street}, {order.Address?.city}, {order.Address?.state} — {order.Address?.pincode}
                                        <span className="ml-2 text-slate-400">· {order.Address?.mobileNo}</span>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {/* Track Delivery */}
                                        <Link
                                            href={`/Track_Order?orderId=${order._id}`}
                                            className="flex items-center gap-1.5 rounded-xl border border-[#8cba80]/50 bg-[#8cba80]/10 px-3 py-2 text-xs font-semibold text-[#2d5724] hover:bg-[#8cba80]/20 transition"
                                        >
                                            <span className="material-icons text-sm">local_shipping</span>
                                            Track Delivery
                                        </Link>

                                        {/* View Product */}
                                        {productId && (
                                            <Link
                                                href={`/Admin/Product_management/Product_Containers_Display?id=${productId}`}
                                                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                                            >
                                                <span className="material-icons text-sm">open_in_new</span>
                                                View Product
                                            </Link>
                                        )}

                                        {/* Edit Address */}
                                        {!nonEditableAddress && (
                                            <button
                                                onClick={() => openEditAddress(order)}
                                                className="flex items-center gap-1.5 rounded-xl border border-[#aec5eb] px-3 py-2 text-xs font-semibold text-[#3a405a] hover:bg-[#aec5eb]/20 transition"
                                            >
                                                <span className="material-icons text-sm">edit_location_alt</span>
                                                Edit Address
                                            </button>
                                        )}

                                        {/* Cancel */}
                                        {isCancellable && (
                                            <button
                                                onClick={() => openCancel(order)}
                                                className="flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition"
                                            >
                                                <span className="material-icons text-sm">cancel</span>
                                                Cancel Order
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── Edit Address Modal ───────────────────────────────────────────── */}
            {editingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-bold text-slate-800">Edit Delivery Address</h2>
                            <button onClick={() => setEditingOrder(null)} className="text-slate-400 hover:text-red-500">
                                <span className="material-icons">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleAddressSubmit} className="space-y-3">
                            {[
                                { label: "Street", name: "street", placeholder: "123 Main Street" },
                                { label: "City",   name: "city",   placeholder: "Mumbai" },
                                { label: "State",  name: "state",  placeholder: "Maharashtra" },
                                { label: "Country", name: "country", placeholder: "India" },
                                { label: "Pincode", name: "pincode", placeholder: "400001" },
                                { label: "Mobile No.", name: "mobileNo", placeholder: "9876543210" },
                            ].map(({ label, name, placeholder }) => (
                                <div key={name}>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                                    <input
                                        name={name}
                                        value={addressForm[name]}
                                        onChange={handleAddressChange}
                                        placeholder={placeholder}
                                        required
                                        className="w-full rounded-xl border border-slate-200 py-2 px-3 text-sm outline-none focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30"
                                    />
                                </div>
                            ))}

                            {editError && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <span className="material-icons text-sm">error_outline</span>
                                    {editError}
                                </p>
                            )}
                            {editSuccess && (
                                <p className="text-sm text-green-600 flex items-center gap-1">
                                    <span className="material-icons text-sm">check_circle_outline</span>
                                    {editSuccess}
                                </p>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingOrder(null)}
                                    className="w-1/2 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={addressUpdating}
                                    className="w-1/2 rounded-xl bg-[#3a405a] py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
                                >
                                    {addressUpdating ? "Saving…" : "Save Address"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Cancel Confirm Modal ─────────────────────────────────────────── */}
            {cancellingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center">

                        {/* Success state after cancel */}
                        {cancelResult ? (
                            <>
                                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                                    <span className="material-icons text-green-600">check_circle</span>
                                </div>
                                <h2 className="text-lg font-bold text-slate-800 mb-2">Order Cancelled</h2>
                                <p className="text-sm text-slate-500 mb-2">
                                    Your order has been successfully cancelled.
                                </p>
                                {/* Refund message — only if backend confirmed refund was initiated */}
                                {cancelResult.refundInitiated && (
                                    <div className="mt-3 rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-700 flex items-start gap-2 text-left">
                                        <span className="material-icons text-base shrink-0 mt-0.5">info</span>
                                        <span>Your refund will be processed within 7 days.</span>
                                    </div>
                                )}
                                <button
                                    onClick={() => { setCancellingOrder(null); setCancelResult(null); }}
                                    className="mt-5 w-full rounded-xl bg-[#3a405a] py-2.5 text-sm font-bold text-white hover:opacity-90"
                                >
                                    Done
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                                    <span className="material-icons text-red-600">cancel</span>
                                </div>
                                <h2 className="text-lg font-bold text-slate-800 mb-2">Cancel Order?</h2>
                                <p className="text-sm text-slate-500 mb-1">
                                    <span className="font-semibold">{cancellingOrder.productId?.title || "This order"}</span>
                                </p>
                                <p className="text-sm text-slate-500 mb-5">
                                    This action cannot be undone.
                                </p>

                                {cancelError && (
                                    <p className="text-sm text-red-600 mb-3 flex items-center justify-center gap-1">
                                        <span className="material-icons text-sm">error_outline</span>
                                        {cancelError}
                                    </p>
                                )}

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setCancellingOrder(null)}
                                        className="w-1/2 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Keep Order
                                    </button>
                                    <button
                                        onClick={confirmCancel}
                                        disabled={cancelling}
                                        className="w-1/2 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                                    >
                                        {cancelling ? "Cancelling…" : "Yes, Cancel"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
