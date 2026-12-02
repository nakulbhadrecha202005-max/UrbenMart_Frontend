"use client";

import { useEffect, useState, useMemo, useRef, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { checkAuth, Get_User_Orders } from "../API/page";

const DELIVERY_STEPS = [
  {
    key: "Placed",
    label: "Order Placed",
    description: "Your order has been received and logged in our system.",
    icon: "shopping_bag",
  },
  {
    key: "Confirmed",
    label: "Confirmed",
    description: "Seller has verified and accepted your order.",
    icon: "verified",
  },
  {
    key: "Shipped",
    label: "Shipped",
    description: "Package is dispatched and on its way to your hub.",
    icon: "local_shipping",
  },
  {
    key: "Delivered",
    label: "Delivered",
    description: "Package has been delivered to your destination address.",
    icon: "home",
  },
];

function TrackOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryOrderId = searchParams.get("orderId");

  const [selectedOrderId, setSelectedOrderId] = useState(
    queryOrderId ? String(queryOrderId) : ""
  );
  const hasClickedOrderRef = useRef(false);
  const prevQueryOrderIdRef = useRef(queryOrderId ? String(queryOrderId) : "");
  const [copiedId, setCopiedId] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");

  // Google Material Icons fallback
  useEffect(() => {
    if (!document.getElementById("gm-icons-link")) {
      const link = document.createElement("link");
      link.id = "gm-icons-link";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
      document.head.appendChild(link);
    }
  }, []);

  // 1. Check Authentication
  const {
    data: authData,
    isLoading: authLoading,
    isError: authError,
  } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
    retry: 1,
  });

  const isLoggedIn = !!authData?.user;

  // 2. Fetch User Orders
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

  const orders = useMemo(() => {
    return Array.isArray(ordersData?.data) ? ordersData.data : [];
  }, [ordersData]);

  // Sync selectedOrderId with URL ?orderId= or fall back to first order once loaded
  useEffect(() => {
    let cancelled = false;
    const nextQueryId = queryOrderId ? String(queryOrderId) : "";

    Promise.resolve().then(() => {
      if (cancelled) return;
      if (nextQueryId && nextQueryId !== prevQueryOrderIdRef.current) {
        prevQueryOrderIdRef.current = nextQueryId;
        setSelectedOrderId(nextQueryId);
        return;
      }
      prevQueryOrderIdRef.current = nextQueryId;
      if (!nextQueryId && !hasClickedOrderRef.current && orders.length > 0) {
        setSelectedOrderId((prev) => prev || String(orders[0]._id));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [queryOrderId, orders]);

  const handleSelectOrder = (order) => {
    const nextId = String(order._id);
    hasClickedOrderRef.current = true;
    prevQueryOrderIdRef.current = nextId;
    setSelectedOrderId(nextId);
    router.replace(`/Track_Order?orderId=${nextId}`, { scroll: false });
  };

  // Find active selected order
  const activeOrder = useMemo(() => {
    if (!orders.length) return null;
    if (selectedOrderId) {
      const found = orders.find(
        (o) => String(o._id) === String(selectedOrderId)
      );
      if (found) return found;
    }
    return orders[0];
  }, [orders, selectedOrderId]);

  // Filtered orders for selection sidebar/list
  const filteredOrders = useMemo(() => {
    if (!searchFilter.trim()) return orders;
    const q = searchFilter.toLowerCase();
    return orders.filter(
      (o) =>
        String(o._id).toLowerCase().includes(q) ||
        (o.productId?.title || "").toLowerCase().includes(q) ||
        (o.orderStatus || "").toLowerCase().includes(q)
    );
  }, [orders, searchFilter]);

  // Copy order ID helper
  const handleCopy = (id) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  // Helper date formatter
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // Status step index calculation
  const getStepIndex = (status) => {
    switch (status) {
      case "Placed":
        return 0;
      case "Confirmed":
        return 1;
      case "Shipped":
        return 2;
      case "Delivered":
        return 3;
      default:
        return 0;
    }
  };

  // Payment badge helper
  const paymentBadgeClass = (status) => {
    switch (status) {
      case "Paid":
        return "bg-[#8cba80]/20 text-[#2d5724] border border-[#8cba80]/40";
      case "Pending":
        return "bg-amber-100 text-amber-800 border border-amber-200";
      case "Failed":
        return "bg-rose-100 text-rose-800 border border-rose-200";
      case "Refund Initiated":
        return "bg-blue-100 text-blue-800 border border-blue-200";
      default:
        return "bg-slate-100 text-slate-700 border border-slate-200";
    }
  };

  // 1. Loading state
  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#f4f7fa] py-12 px-4 sm:px-6 lg:px-8 text-slate-800 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-md border border-slate-200 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#aec5eb]/20 flex items-center justify-center animate-pulse">
            <span className="material-icons text-3xl text-[#3a405a]">
              local_shipping
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#3a405a]">
            Loading Order Tracking...
          </h2>
          <p className="text-xs text-slate-500">
            Please wait while we verify your account session.
          </p>
        </div>
      </main>
    );
  }

  // 2. Unauthenticated state
  if (authError || !isLoggedIn) {
    return (
      <main className="min-h-screen bg-[#f4f7fa] py-12 px-4 sm:px-6 lg:px-8 text-slate-800 flex items-center justify-center">
        <div className="max-w-lg w-full bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
            <span className="material-icons text-3xl">lock</span>
          </div>
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3">
            Authentication Required
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight mb-2">
            Track Your Delivery
          </h2>
          <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-6 leading-relaxed">
            Please log in with your account to view live tracking and status updates for your purchased products.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href="/User_Profile/Login"
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-icons text-base">login</span>
              Log In to Track
            </Link>
            <Link
              href="/"
              className="px-6 py-2.5 rounded-xl text-xs font-semibold text-[#dae9f5e6] border border-[#aec5eb]/40 hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-icons text-base">storefront</span>
              Browse Store
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isCancelled = activeOrder?.orderStatus === "Cancelled";
  const currentStepIndex = isCancelled ? -1 : getStepIndex(activeOrder?.orderStatus);

  return (
    <main className="min-h-screen bg-[#f4f7fa] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* ── Top Header Banner ── */}
        <div className="bg-gradient-to-r from-[#3a405a] via-[#2f354b] to-[#222636] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-1 relative z-10">
            <div className="flex items-center gap-2">
              <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8cba80]/20 text-[#8cba80] border border-[#8cba80]/30">
                Live Shipment Hub
              </span>
              {orders.length > 0 && (
                <span className="text-xs text-[#dae9f5e6]">
                  ({orders.length} Total {orders.length === 1 ? "Order" : "Orders"})
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Product Delivery Tracking
            </h1>
            <p className="text-xs sm:text-sm text-[#dae9f5e6]">
              Real-time delivery milestone updates for your orders.
            </p>
          </div>

          <div className="flex items-center gap-3 relative z-10 shrink-0">
            <Link
              href="/My_Orders"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#dae9f5e6] border border-[#aec5eb]/40 hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              <span className="material-icons text-base">receipt_long</span>
              All Orders
            </Link>
            <Link
              href="/User_Profile"
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center gap-1.5"
            >
              <span className="material-icons text-base">person</span>
              Profile
            </Link>
          </div>
        </div>

        {/* ── Orders Content ── */}
        {ordersLoading ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-md border border-slate-200">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#aec5eb]/20 flex items-center justify-center animate-spin text-[#3a405a] mb-3">
              <span className="material-icons text-2xl">sync</span>
            </div>
            <p className="text-sm font-semibold text-[#3a405a]">
              Fetching your order records...
            </p>
          </div>
        ) : ordersError ? (
          <div className="bg-white rounded-3xl p-8 text-center shadow-md border border-rose-200 text-rose-700">
            <span className="material-icons text-4xl mb-2">error_outline</span>
            <p className="text-sm font-bold">Failed to load order tracking details</p>
            <p className="text-xs text-rose-500 mt-1">
              {ordersFetchError?.message || "Please check your network and try again."}
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-md border border-slate-200 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
              <span className="material-icons text-3xl">inventory_2</span>
            </div>
            <h3 className="text-lg font-bold text-[#3a405a]">No Orders Placed Yet</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              You do not have any active or previous orders to track. Explore our store to place your first order.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 transition-all shadow-md"
            >
              <span className="material-icons text-base">shopping_cart</span>
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* ── Left Column: Orders Selector (Mobile Scrollable / Desktop Sidebar) ── */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-md border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#3a405a] flex items-center gap-1.5">
                  <span className="material-icons text-base text-[#8cba80]">
                    view_list
                  </span>
                  Select Order
                </h3>
                <span className="text-[11px] font-semibold text-slate-400">
                  {filteredOrders.length} {filteredOrders.length === 1 ? "Item" : "Items"}
                </span>
              </div>

              {/* Quick Search */}
              <div className="relative">
                <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Filter by Order ID or Product..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#aec5eb]"
                />
              </div>

              {/* Order Cards List */}
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredOrders.map((order) => {
                  const isSelected =
                    String(order._id) ===
                    String(selectedOrderId || activeOrder?._id || "");
                  const isOrderCancelled = order.orderStatus === "Cancelled";

                  return (
                    <button
                      key={order._id}
                      type="button"
                      onClick={() => handleSelectOrder(order)}
                      aria-pressed={isSelected}
                      className={`w-full text-left p-3.5 rounded-2xl transition-all border flex items-center gap-3 ${
                        isSelected
                          ? "bg-[#3a405a] text-white border-[#3a405a] shadow-md scale-[1.01] ring-2 ring-[#aec5eb]"
                          : "bg-slate-50/70 hover:bg-slate-100/80 text-slate-700 border-slate-200/80"
                      }`}
                    >
                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {order.productId?.images?.[0]?.url ? (
                          <img
                            src={order.productId.images[0].url}
                            alt={order.productId?.title || "Product"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className={`material-icons text-xl ${isSelected ? "text-slate-400" : "text-slate-300"}`}>
                            image
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold truncate ${isSelected ? "text-white" : "text-slate-800"}`}>
                          {order.productId?.title || "Product Order"}
                        </p>
                        <p className={`text-[11px] font-mono truncate mt-0.5 ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                          ID: #{String(order._id).slice(-6)}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <span className={`text-[11px] font-bold ${isSelected ? "text-[#f2b79f]" : "text-[#6d3d14]"}`}>
                            ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isOrderCancelled
                                ? isSelected
                                  ? "bg-rose-400/30 text-rose-200"
                                  : "bg-rose-100 text-rose-700"
                                : isSelected
                                ? "bg-[#8cba80]/30 text-[#8cba80]"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Right Column: Active Order Tracking Detail & Timeline ── */}
            {activeOrder && (
              <div className="lg:col-span-8 space-y-6">

                {/* 1. Order Summary Card */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-6">
                  
                  {/* Header Row: Title, ID & Badges */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          Tracking Details
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-500">
                          {formatDate(activeOrder.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base sm:text-lg font-mono font-extrabold text-[#3a405a]">
                          Order #{activeOrder._id}
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleCopy(activeOrder._id)}
                          title="Copy Order ID"
                          className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
                        >
                          <span className="material-icons text-base">
                            {copiedId ? "done" : "content_copy"}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Status badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          isCancelled
                            ? "bg-rose-100 text-rose-700 border border-rose-200"
                            : activeOrder.orderStatus === "Delivered"
                            ? "bg-[#8cba80]/20 text-[#2d5724] border border-[#8cba80]/40"
                            : "bg-[#aec5eb]/20 text-[#3a405a] border border-[#aec5eb]/40"
                        }`}
                      >
                        {activeOrder.orderStatus}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${paymentBadgeClass(activeOrder.paymentStatus)}`}>
                        {activeOrder.paymentType} · {activeOrder.paymentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Product Snippet Row */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-[#f8fafc] p-4 rounded-2xl border border-slate-100">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {activeOrder.productId?.images?.[0]?.url ? (
                        <img
                          src={activeOrder.productId.images[0].url}
                          alt={activeOrder.productId?.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="material-icons text-3xl text-slate-300">
                          inventory_2
                        </span>
                      )}
                    </div>

                    <div className="flex-1 space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#3a405a]">
                        {activeOrder.productId?.title || "Purchased Item"}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>Quantity: <strong className="text-slate-700">{activeOrder.quantity}</strong></span>
                        {activeOrder.size && (
                          <span>Size: <strong className="text-slate-700">{activeOrder.size}</strong></span>
                        )}
                        <span>Total Paid: <strong className="text-[#6d3d14] font-bold">₹{(activeOrder.totalAmount || 0).toLocaleString("en-IN")}</strong></span>
                      </div>
                    </div>

                    {activeOrder.productId?._id && (
                      <Link
                        href={`/Admin/Product_management/Product_Containers_Display?id=${activeOrder.productId._id}`}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-white hover:text-[#3a405a] transition flex items-center gap-1 self-start sm:self-center shrink-0"
                      >
                        <span className="material-icons text-sm">open_in_new</span>
                        Product
                      </Link>
                    )}
                  </div>

                  {/* ── 2. Delivery Tracking Timeline ── */}
                  <div className="space-y-6 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#3a405a] flex items-center gap-2">
                        <span className="material-icons text-base text-[#8cba80]">
                          timeline
                        </span>
                        Delivery Status Timeline
                      </h3>
                      <span className="text-xs text-slate-400">
                        Carrier Status: <strong className="text-slate-600 capitalize">{activeOrder.orderStatus}</strong>
                      </span>
                    </div>

                    {/* If Cancelled: Show Cancelled State Separately */}
                    {isCancelled ? (
                      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-rose-800 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="material-icons text-2xl text-rose-600">
                            cancel
                          </span>
                          <h4 className="text-sm font-bold text-rose-900">
                            Order Was Cancelled
                          </h4>
                        </div>
                        <p className="text-xs text-rose-700 leading-relaxed">
                          This order was cancelled. Any inventory reserved for this item has been released.
                          If payment was processed via UPI, a refund has been initiated to your original payment method.
                        </p>
                        <div className="pt-2 text-[11px] text-rose-600 flex items-center gap-1">
                          <span className="material-icons text-xs">info</span>
                          Payment Status: {activeOrder.paymentStatus} · Method: {activeOrder.paymentType}
                        </div>
                      </div>
                    ) : (
                      /* Standard Timeline: Order Placed → Confirmed → Shipped → Delivered */
                      <div className="relative pt-4 pb-2">
                        {/* Desktop Horizontal Stepper */}
                        <div className="hidden sm:grid sm:grid-cols-4 gap-2 relative">
                          {/* Connecting Bar behind icons */}
                          <div
                            className="absolute top-6 left-0 right-0 h-1 bg-slate-200 -z-0 mx-10"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full bg-[#8cba80] transition-all duration-500"
                              style={{
                                width: `${(currentStepIndex / (DELIVERY_STEPS.length - 1)) * 100}%`,
                              }}
                            />
                          </div>

                          {DELIVERY_STEPS.map((step, idx) => {
                            const isCompleted = idx < currentStepIndex;
                            const isCurrent = idx === currentStepIndex;
                            const isPending = idx > currentStepIndex;

                            return (
                              <div
                                key={step.key}
                                className="flex flex-col items-center text-center relative z-10 px-2"
                              >
                                {/* Circle Node */}
                                <div
                                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm ${
                                    isCompleted
                                      ? "bg-[#8cba80] text-white shadow-emerald-200"
                                      : isCurrent
                                      ? "bg-[#3a405a] text-[#f2b79f] ring-4 ring-[#aec5eb]/40"
                                      : "bg-white border-2 border-slate-200 text-slate-300"
                                  }`}
                                >
                                  <span className="material-icons text-xl">
                                    {isCompleted ? "done" : step.icon}
                                  </span>
                                </div>

                                {/* Label & Info */}
                                <div className="mt-3 space-y-1">
                                  <p
                                    className={`text-xs font-bold ${
                                      isCurrent
                                        ? "text-[#3a405a]"
                                        : isCompleted
                                        ? "text-[#2d5724]"
                                        : "text-slate-400"
                                    }`}
                                  >
                                    {step.label}
                                  </p>
                                  <span
                                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                      isCurrent
                                        ? "bg-[#f2b79f] text-[#6d3d14]"
                                        : isCompleted
                                        ? "bg-[#8cba80]/20 text-[#2d5724]"
                                        : "bg-slate-100 text-slate-400"
                                    }`}
                                  >
                                    {isCurrent
                                      ? "In Progress"
                                      : isCompleted
                                      ? "Completed"
                                      : "Upcoming"}
                                  </span>
                                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                                    {step.description}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Mobile Vertical Stepper */}
                        <div className="sm:hidden space-y-6 relative pl-4 border-l-2 border-slate-200 ml-5">
                          {DELIVERY_STEPS.map((step, idx) => {
                            const isCompleted = idx < currentStepIndex;
                            const isCurrent = idx === currentStepIndex;
                            const isPending = idx > currentStepIndex;

                            return (
                              <div key={step.key} className="relative flex items-start gap-4">
                                {/* Dot on vertical line */}
                                <div
                                  className={`absolute -left-[27px] top-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                                    isCompleted
                                      ? "bg-[#8cba80] text-white"
                                      : isCurrent
                                      ? "bg-[#3a405a] text-[#f2b79f] ring-4 ring-[#aec5eb]/40"
                                      : "bg-white border-2 border-slate-200 text-slate-300"
                                  }`}
                                >
                                  <span className="material-icons text-sm">
                                    {isCompleted ? "done" : step.icon}
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <p
                                      className={`text-xs font-bold ${
                                        isCurrent
                                          ? "text-[#3a405a]"
                                          : isCompleted
                                          ? "text-[#2d5724]"
                                          : "text-slate-400"
                                      }`}
                                    >
                                      {step.label}
                                    </p>
                                    <span
                                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                        isCurrent
                                          ? "bg-[#f2b79f] text-[#6d3d14]"
                                          : isCompleted
                                          ? "bg-[#8cba80]/20 text-[#2d5724]"
                                          : "bg-slate-100 text-slate-400"
                                      }`}
                                    >
                                      {isCurrent ? "Current" : isCompleted ? "Done" : "Pending"}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 leading-snug">
                                    {step.description}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ── 3. Destination Address & Payment Overview ── */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    
                    {/* Delivery Address */}
                    <div className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center gap-2 text-slate-700">
                        <span className="material-icons text-base text-[#aec5eb]">
                          pin_drop
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Delivery Destination
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                        {activeOrder.Address?.street}, {activeOrder.Address?.city}
                        <br />
                        {activeOrder.Address?.state} — {activeOrder.Address?.pincode}
                        <br />
                        {activeOrder.Address?.country}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 pt-1">
                        <span className="material-icons text-xs text-slate-400">phone</span>
                        Contact: {activeOrder.Address?.mobileNo}
                      </p>
                    </div>

                    {/* Payment & Invoice Details */}
                    <div className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center gap-2 text-slate-700">
                        <span className="material-icons text-base text-[#aec5eb]">
                          payment
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Payment Breakdown
                        </span>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between text-slate-600">
                          <span>Payment Method:</span>
                          <strong className="text-slate-800">{activeOrder.paymentType}</strong>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Payment Status:</span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${paymentBadgeClass(activeOrder.paymentStatus)}`}>
                            {activeOrder.paymentStatus}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                          <span className="font-bold text-slate-700">Grand Total:</span>
                          <strong className="text-[#6d3d14] font-bold text-sm">
                            ₹{(activeOrder.totalAmount || 0).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </main>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f7fa] py-12 px-4 flex items-center justify-center text-slate-600 text-sm">
          Loading Tracking Page...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
