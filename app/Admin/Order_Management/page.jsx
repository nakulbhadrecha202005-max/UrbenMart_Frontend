"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkAuth, Get_All_Orders, Update_Order, Delete_Order } from "../../API/page";

// ─── Status badge color helper ───────────────────────────────────────────────
function orderStatusClass(status) {
    switch (status) {
        case "Placed": return "bg-blue-50 text-blue-700";
        case "Confirmed": return "bg-indigo-50 text-indigo-700";
        case "Shipped": return "bg-amber-50 text-amber-700";
        case "Delivered": return "bg-green-50 text-green-700";
        case "Cancelled": return "bg-red-50 text-red-700";
        default: return "bg-slate-50 text-slate-600";
    }
}

function paymentStatusClass(status) {
    switch (status) {
        case "Paid": return "bg-green-50 text-green-700";
        case "Failed": return "bg-red-50 text-red-700";
        default: return "bg-amber-50 text-amber-700";
    }
}

const ORDER_STATUSES = ["Placed", "Confirmed", "Shipped", "Delivered", "Cancelled"];
const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refund Initiated"];

export default function Order_Management() {
    const router = useRouter();
    const queryClient = useQueryClient();

    // ── Auth ────────────────────────────────────────────────────────────────
    const { data: authData, isLoading: authLoading, isError: authError } = useQuery({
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

    // ── Fetch all orders (admin only) ────────────────────────────────────────
    const {
        data: ordersData,
        isLoading: ordersLoading,
        isError: ordersError,
        error: ordersFetchError,
    } = useQuery({
        queryKey: ["adminOrders"],
        queryFn: Get_All_Orders,
        enabled: isAuthorized,
    });

    const orders = Array.isArray(ordersData?.data) ? ordersData.data : [];
    console.log(orders)
    // ── Search / filter state ────────────────────────────────────────────────
    const [search, setSearch] = useState("");
    const [filterOrderStatus, setFilterOrderStatus] = useState("");
    const [filterPaymentStatus, setFilterPaymentStatus] = useState("");
    const [filterPaymentType, setFilterPaymentType] = useState("");

    // ── Selection ────────────────────────────────────────────────────────────
    const [selectedId, setSelectedId] = useState(null);

    // ── Edit modal state ─────────────────────────────────────────────────────
    const [editingOrder, setEditingOrder] = useState(null);
    const [editForm, setEditForm] = useState({
        orderStatus: "",
        paymentStatus: "",
    });
    const [editError, setEditError] = useState("");

    // ── Delete confirm state ─────────────────────────────────────────────────
    const [deletingOrder, setDeletingOrder] = useState(null);
    const [deleteError, setDeleteError] = useState("");

    // ── Update mutation ──────────────────────────────────────────────────────
    const { mutate: doUpdate, isPending: updating } = useMutation({
        mutationFn: Update_Order,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["adminOrders"] });
            setEditingOrder(null);
            setEditError("");
        },
        onError: (err) => {
            setEditError(err?.message || "Failed to update order");
        },
    });

    // ── Delete mutation ──────────────────────────────────────────────────────
    const { mutate: doDelete, isPending: deleting } = useMutation({
        mutationFn: Delete_Order,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["adminOrders"] });
            setDeletingOrder(null);
            setSelectedId(null);
            setDeleteError("");
        },
        onError: (err) => {
            setDeleteError(err?.message || "Failed to delete order");
        },
    });

    // ── Filtered orders ──────────────────────────────────────────────────────
    const filteredOrders = orders.filter((order) => {
        const q = search.toLowerCase().trim();

        const orderId = String(order._id || "").toLowerCase();
        const productName = String(order.productId?.title || "").toLowerCase();
        const email = String(order.userId?.email || "").toLowerCase();
        const price = String(order.totalAmount || "");
        const qty = String(order.quantity || "");
        const payType = String(order.paymentType || "").toLowerCase();
        const payStatus = String(order.paymentStatus || "").toLowerCase();
        const orderStatus = String(order.orderStatus || "").toLowerCase();

        const matchSearch = !q || [orderId, productName, email, price, qty, payType, payStatus, orderStatus].some(
            (field) => field.includes(q)
        );

        const matchOrderStatus =
            !filterOrderStatus || order.orderStatus === filterOrderStatus;
        const matchPaymentStatus =
            !filterPaymentStatus || order.paymentStatus === filterPaymentStatus;
        const matchPaymentType =
            !filterPaymentType || order.paymentType === filterPaymentType;

        return matchSearch && matchOrderStatus && matchPaymentStatus && matchPaymentType;
    });


    const selectedOrder = orders.find((o) => o._id === selectedId) || null;

    // ── Handlers ─────────────────────────────────────────────────────────────
    function openEdit(order) {
        setEditingOrder(order);
        setEditError("");
        setEditForm({
            orderStatus: order.orderStatus || "Placed",
            paymentStatus: order.paymentStatus || "Pending",
        });
    }

    function handleEditSubmit(e) {
        e.preventDefault();
        if (!editingOrder) return;
        doUpdate({ id: editingOrder._id, data: editForm });
    }

    function openDelete(order) {
        setDeletingOrder(order);
        setDeleteError("");
    }

    function confirmDelete() {
        if (!deletingOrder) return;
        doDelete(deletingOrder._id);
    }

    // ── Loading state ─────────────────────────────────────────────────────────
    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
                <p className="text-[#3a405a] font-medium text-sm">Checking authorization…</p>
            </div>
        );
    }

    // ── Access-denied for non-admins ──────────────────────────────────────────
    if (!isAuthorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
                <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center">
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
                        You do not have administrative privileges to view order data.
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
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div>
                    <p className="text-sm font-semibold text-[#6d3d14]">ADMIN DASHBOARD</p>
                    <h1 className="mt-1 text-2xl font-extrabold text-[#3a405a] sm:text-3xl">
                        Customer Orders
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        View, update, and delete customer orders. Monitor payment and delivery status.
                    </p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <span className="material-icons text-2xl text-[#3a405a]">shopping_bag</span>
                        <p className="mt-3 text-sm text-slate-500">Total Orders</p>
                        <h2 className="mt-1 text-2xl font-extrabold text-[#3a405a]">
                            {ordersLoading ? "—" : orders.length}
                        </h2>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <span className="material-icons text-2xl text-amber-600">pending_actions</span>
                        <p className="mt-3 text-sm text-slate-500">Pending Orders</p>
                        <h2 className="mt-1 text-2xl font-extrabold text-[#3a405a]">
                            {ordersLoading ? "—" : orders.filter((o) => o.orderStatus === "Placed").length}
                        </h2>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <span className="material-icons text-2xl text-green-600">payments</span>
                        <p className="mt-3 text-sm text-slate-500">Total Order Value</p>
                        <h2 className="mt-1 text-2xl font-extrabold text-[#3a405a]">
                            {ordersLoading
                                ? "—"
                                : `₹${orders.reduce((t, o) => t + (o.totalAmount || 0), 0).toLocaleString("en-IN")}`}
                        </h2>
                    </div>
                </div>

                {/* Orders Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* Table controls */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#3a405a]">All Orders</h2>
                            <p className="mt-1 text-xs text-slate-500">Manage and review customer purchases.</p>
                        </div>

                        <div className="flex flex-wrap gap-2 items-center">
                            {/* Search */}
                            <div className="relative">
                                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400">search</span>
                                <input
                                    type="text"
                                    placeholder="Search orders…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-[#aec5eb] focus:ring-2 focus:ring-[#aec5eb]/30 w-52"
                                />
                            </div>

                            {/* Filter: Order Status */}
                            <select
                                value={filterOrderStatus}
                                onChange={(e) => setFilterOrderStatus(e.target.value)}
                                className="rounded-xl border border-slate-200 py-2 px-3 text-sm outline-none focus:border-[#aec5eb]"
                            >
                                <option value="">All Statuses</option>
                                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>

                            {/* Filter: Payment Status */}
                            <select
                                value={filterPaymentStatus}
                                onChange={(e) => setFilterPaymentStatus(e.target.value)}
                                className="rounded-xl border border-slate-200 py-2 px-3 text-sm outline-none focus:border-[#aec5eb]"
                            >
                                <option value="">All Payment</option>
                                {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>

                            {/* Filter: Payment Type */}
                            <select
                                value={filterPaymentType}
                                onChange={(e) => setFilterPaymentType(e.target.value)}
                                className="rounded-xl border border-slate-200 py-2 px-3 text-sm outline-none focus:border-[#aec5eb]"
                            >
                                <option value="">All Types</option>
                                <option value="COD">COD</option>
                                <option value="UPI">UPI</option>
                            </select>
                        </div>
                    </div>

                    {/* Orders fetch error */}
                    {ordersError && (
                        <div className="px-5 py-4 text-sm text-red-600 flex items-center gap-2">
                            <span className="material-icons text-base">error_outline</span>
                            {ordersFetchError?.message || "Failed to load orders"}
                        </div>
                    )}

                    {/* Orders loading */}
                    {ordersLoading && (
                        <div className="px-5 py-12 text-center">
                            <span className="material-icons text-4xl text-slate-300 animate-spin">sync</span>
                            <p className="mt-2 text-sm font-semibold text-slate-500">Loading orders…</p>
                        </div>
                    )}

                    {/* Table */}
                    {!ordersLoading && !ordersError && (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden lg:block overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-4 py-4">Select</th>
                                            <th className="px-4 py-4">Customer Email</th>
                                            <th className="px-4 py-4">Product</th>
                                            <th className="px-4 py-4">Qty</th>
                                            <th className="px-4 py-4">Total</th>
                                            <th className="px-4 py-4">Payment</th>
                                            <th className="px-4 py-4">Order Status</th>
                                            <th className="px-4 py-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredOrders.map((order) => {
                                            const isSelected = selectedId === order._id;
                                            const productId = order.productId?._id || order.productId;

                                            return (
                                                <tr
                                                    key={order._id}
                                                    className={`transition hover:bg-slate-50 ${isSelected
                                                        ? "bg-[#aec5eb]/10 ring-1 ring-inset ring-[#aec5eb]"
                                                        : ""
                                                        }`}
                                                >
                                                    <td className="px-4 py-4">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() =>
                                                                setSelectedId(isSelected ? null : order._id)
                                                            }
                                                            className="h-4 w-4 cursor-pointer accent-[#3a405a]"
                                                            aria-label="Select order"
                                                        />
                                                    </td>

                                                    <td className="px-4 py-4 text-sm text-slate-700">
                                                        {order.userEmail || (
                                                            <span className="italic text-slate-400">N/A</span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                                                        {order.productId?.title || (
                                                            <span className="italic text-slate-400">Unknown</span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm text-slate-600">
                                                        {order.quantity}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm font-bold text-[#3a405a]">
                                                        ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-xs font-semibold text-slate-600">
                                                                {order.paymentType}
                                                            </span>
                                                            <span
                                                                className={`inline-block w-fit rounded-md px-2 py-1 text-xs font-bold ${paymentStatusClass(
                                                                    order.paymentStatus
                                                                )}`}
                                                            >
                                                                {order.paymentStatus}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span
                                                            className={`inline-block rounded-lg px-3 py-1.5 text-xs font-bold ${orderStatusClass(
                                                                order.orderStatus
                                                            )}`}
                                                        >
                                                            {order.orderStatus}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <button
                                                                onClick={() => openEdit(order)}
                                                                title="Update order"
                                                                className="flex items-center gap-1 rounded-lg bg-[#aec5eb]/20 px-3 py-2 text-xs font-semibold text-[#3a405a] transition hover:bg-[#aec5eb]/40"
                                                            >
                                                                <span className="material-icons text-sm">edit</span>
                                                                Update
                                                            </button>

                                                            <button
                                                                onClick={() => openDelete(order)}
                                                                title="Delete order"
                                                                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                                            >
                                                                <span className="material-icons text-sm">
                                                                    delete_outline
                                                                </span>
                                                                Delete
                                                            </button>

                                                            {productId && (
                                                                <Link
                                                                    href={`/Admin/Product_management/Product_Containers_Display?id=${productId}`}
                                                                    title="View product"
                                                                    className="flex items-center gap-1 rounded-lg bg-[#f2b79f]/20 px-3 py-2 text-xs font-semibold text-[#6d3d14] transition hover:bg-[#f2b79f]/40"
                                                                >
                                                                    <span className="material-icons text-sm">
                                                                        open_in_new
                                                                    </span>
                                                                    Product
                                                                </Link>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {filteredOrders.length === 0 && (
                                            <tr>
                                                <td colSpan="8" className="px-5 py-12 text-center">
                                                    <span className="material-icons text-4xl text-slate-300">
                                                        search_off
                                                    </span>
                                                    <p className="mt-2 text-sm font-semibold text-slate-500">
                                                        No orders found
                                                    </p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile and Tablet Order Cards */}
                            <div className="grid grid-cols-1 gap-4 lg:hidden">
                                {filteredOrders.map((order) => {
                                    const isSelected = selectedId === order._id;
                                    const productId = order.productId?._id || order.productId;

                                    return (
                                        <div
                                            key={order._id}
                                            className={`overflow-hidden rounded-xl border bg-white shadow-sm transition ${isSelected
                                                ? "border-[#aec5eb] ring-2 ring-[#aec5eb]/40"
                                                : "border-slate-200"
                                                }`}
                                        >
                                            {/* Card Header */}
                                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
                                                <div className="flex min-w-0 items-start gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() =>
                                                            setSelectedId(isSelected ? null : order._id)
                                                        }
                                                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#3a405a]"
                                                        aria-label="Select order"
                                                    />

                                                    <div className="min-w-0">
                                                        <p className="break-all text-sm font-semibold text-[#3a405a]">
                                                            {order.userEmail || "Email not available"}
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-500">
                                                            Quantity: {order.quantity}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span
                                                    className={`shrink-0 rounded-lg px-2 py-1 text-xs font-bold ${orderStatusClass(
                                                        order.orderStatus
                                                    )}`}
                                                >
                                                    {order.orderStatus}
                                                </span>
                                            </div>

                                            {/* Card Details */}
                                            <div className="space-y-4 p-4">
                                                <div>
                                                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                                                        Product
                                                    </p>
                                                    <p className="break-words text-sm font-semibold text-slate-800">
                                                        {order.productId?.title || "Unknown product"}
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between gap-3">
                                                    <div>
                                                        <p className="text-xs text-slate-500">Total Amount</p>
                                                        <p className="mt-1 text-lg font-bold text-[#3a405a]">
                                                            ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                                                        </p>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-xs text-slate-500">Payment Method</p>
                                                        <p className="mt-1 text-sm font-semibold text-slate-700">
                                                            {order.paymentType}
                                                        </p>
                                                        <span
                                                            className={`mt-1 inline-block rounded-md px-2 py-1 text-xs font-bold ${paymentStatusClass(
                                                                order.paymentStatus
                                                            )}`}
                                                        >
                                                            {order.paymentStatus}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Mobile Actions */}
                                                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-3">
                                                    <button
                                                        onClick={() => openEdit(order)}
                                                        className="flex min-h-10 items-center justify-center gap-1 rounded-lg bg-[#aec5eb]/30 px-2 py-2 text-xs font-semibold text-[#3a405a] transition hover:bg-[#aec5eb]/50"
                                                    >
                                                        <span className="material-icons text-base">edit</span>
                                                        Update
                                                    </button>

                                                    <button
                                                        onClick={() => openDelete(order)}
                                                        className="flex min-h-10 items-center justify-center gap-1 rounded-lg bg-red-50 px-2 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                                    >
                                                        <span className="material-icons text-base">
                                                            delete_outline
                                                        </span>
                                                        Delete
                                                    </button>

                                                    {productId && (
                                                        <Link
                                                            href={`/Admin/Product_management/Product_Containers_Display?id=${productId}`}
                                                            className="col-span-2 flex min-h-10 items-center justify-center gap-1 rounded-lg bg-[#f2b79f]/30 px-2 py-2 text-xs font-semibold text-[#6d3d14] transition hover:bg-[#f2b79f]/50 sm:col-span-1"
                                                        >
                                                            <span className="material-icons text-base">
                                                                open_in_new
                                                            </span>
                                                            View Product
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* No Orders Found */}
                                {filteredOrders.length === 0 && (
                                    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
                                        <span className="material-icons text-4xl text-slate-300">
                                            search_off
                                        </span>
                                        <p className="mt-2 text-sm font-semibold text-slate-600">
                                            No orders found
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Try changing your search or filters.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}


                    <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                        Showing {filteredOrders.length} of {orders.length} orders
                    </div>
                </div>

                {/* Selected order detail strip */}
                {selectedOrder && (
                    <div className="rounded-2xl border border-[#aec5eb] bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-bold text-[#3a405a] flex items-center gap-2">
                                <span className="material-icons text-base text-[#6d3d14]">info</span>
                                Selected Order Details
                            </h3>
                            <button onClick={() => setSelectedId(null)} className="text-slate-400 hover:text-red-500">
                                <span className="material-icons text-lg">close</span>
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase">Customer</p>
                                <p className="text-slate-700 mt-1">{selectedOrder.userId?.email || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase">Product</p>
                                <p className="text-slate-700 mt-1">{selectedOrder.productId?.title || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase">Address</p>
                                <p className="text-slate-700 mt-1">
                                    {selectedOrder.Address?.street}, {selectedOrder.Address?.city},&nbsp;
                                    {selectedOrder.Address?.state} - {selectedOrder.Address?.pincode}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase">Mobile</p>
                                <p className="text-slate-700 mt-1">{selectedOrder.Address?.mobileNo}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Edit Modal ──────────────────────────────────────────────────── */}
            {editingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-bold text-slate-800">Update Order</h2>
                            <button onClick={() => setEditingOrder(null)} className="text-slate-400 hover:text-red-500">
                                <span className="material-icons">close</span>
                            </button>
                        </div>

                        <p className="text-xs text-slate-500 mb-4">
                            Customer: <span className="font-semibold text-slate-700">{editingOrder.userId?.email || "N/A"}</span>
                        </p>

                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Order Status</label>
                                <select
                                    value={editForm.orderStatus}
                                    onChange={(e) => setEditForm((p) => ({ ...p, orderStatus: e.target.value }))}
                                    className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm outline-none focus:border-[#aec5eb]"
                                >
                                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Payment Status</label>
                                <select
                                    value={editForm.paymentStatus}
                                    onChange={(e) => setEditForm((p) => ({ ...p, paymentStatus: e.target.value }))}
                                    className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm outline-none focus:border-[#aec5eb]"
                                >
                                    {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>

                            {editError && (
                                <p className="text-sm text-red-600 flex items-center gap-1">
                                    <span className="material-icons text-sm">error_outline</span>
                                    {editError}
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
                                    disabled={updating}
                                    className="w-1/2 rounded-xl bg-[#3a405a] py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
                                >
                                    {updating ? "Saving…" : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── Delete Confirm Modal ────────────────────────────────────────── */}
            {deletingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                            <span className="material-icons text-red-600">delete_forever</span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 text-center mb-2">Delete Order?</h2>
                        <p className="text-sm text-slate-500 text-center mb-1">
                            Customer: <span className="font-semibold">{deletingOrder.userId?.email || "N/A"}</span>
                        </p>
                        <p className="text-sm text-slate-500 text-center mb-5">This action cannot be undone.</p>

                        {deleteError && (
                            <p className="text-sm text-red-600 text-center mb-3 flex items-center justify-center gap-1">
                                <span className="material-icons text-sm">error_outline</span>
                                {deleteError}
                            </p>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeletingOrder(null)}
                                className="w-1/2 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={deleting}
                                className="w-1/2 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {deleting ? "Deleting…" : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}