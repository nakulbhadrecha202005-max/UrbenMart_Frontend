"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  checkAuth,
  Get_Cart,
  Update_Cart_Quantity,
  Delete_Cart,
  Confirm_Order,
} from "../API/page";
import Link from "next/link";
import Order_Confirm from "../Order_Confirm/page";

const Page = () => {
  //update data
  const queryClient = useQueryClient();
  const [selectedCartItem, setSelectedCartItem] = useState(null);
  const [guestCart, setGuestCart] = useState([]);
  const [isCartEmpty, setIsCartEmpty] = useState(true);
  const [showLoginAlert, setShowLoginAlert] = useState(false);

  const [guestCartLoaded, setGuestCartLoaded] = useState(false);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");

    setGuestCart(Array.isArray(savedCart) ? savedCart : []);
    setGuestCartLoaded(true);
  }, []);

  // ── Auth ──────────────────────────────────────────────────────────────────
  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ["auth"],
    queryFn: checkAuth,
  });

  const userId = authData?.user?._id;

  // ── Cart data ─────────────────────────────────────────────────────────────
  const {
    data,
    isLoading: cartLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["cart", userId],
    queryFn: () => Get_Cart(userId),
    enabled: !!userId,
  });

  console.log("cart data", data);

  const cartItems = userId ? data?.data?.items || [] : guestCart;

  useEffect(() => {
    if (
      authLoading ||
      (!userId && !guestCartLoaded) ||
      (userId && cartLoading)
    ) {
      return;
    }

    setIsCartEmpty(cartItems.length === 0);
  }, [authLoading, userId, guestCartLoaded, cartLoading, cartItems.length]);

  // ── Update quantity ───────────────────────────────────────────────────────
  const updateQuantityMutation = useMutation({
    mutationFn: Update_Cart_Quantity,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart", userId],
      });
    },
  });

  // ── Delete single item ────────────────────────────────────────────────────
  const deleteCartMutation = useMutation({
    mutationFn: Delete_Cart,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart", userId],
      });
    },
  });

  // ── Checkout modal state ──────────────────────────────────────────────────
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutAddress, setCheckoutAddress] = useState({
    street: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    mobileNo: "",
  });
  const [paymentType, setPaymentType] = useState("COD");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [showOrder, setShowOrder] = useState(false);

  // ── Place order mutation (used per cart item) ─────────────────────────────
  const placeOrderMutation = useMutation({
    mutationFn: Confirm_Order,
  });

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setCheckoutAddress((prev) => ({ ...prev, [name]: value }));
  };

  const clearOrderedCartItems = async (itemsToClear) => {
    for (const item of itemsToClear) {
      const productId =
        item?.productId?._id ||
        (typeof item?.productId === "string" ? item.productId : null) ||
        item?._id;
      if (!productId) continue;

      try {
        await deleteCartMutation.mutateAsync({
          userId,
          productId,
        });
      } catch (err) {
        console.error("Failed to remove cart item:", productId, err);
      }
    }

    queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    queryClient.invalidateQueries({ queryKey: ["myOrders"] });
    queryClient.invalidateQueries({ queryKey: ["adminOrders"] });
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingCheckout) return;
    setCheckoutError("");
    setCheckoutSuccess(false);

    const cartItems = userId ? data?.data?.items || [] : guestCart;
    if (cartItems.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    const { street, city, state, country, pincode, mobileNo } = checkoutAddress;
    if (!street || !city || !state || !country || !pincode || !mobileNo) {
      setCheckoutError("Please fill in all address fields.");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      setCheckoutError("Please enter a valid 6-digit pincode.");
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(mobileNo)) {
      setCheckoutError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // If UPI, open your existing working Order_Confirm modal for the item
    if (paymentType === "UPI") {
      const firstItem = cartItems[0];
      if (!firstItem?.productId?._id) return;

      setSelectedCartItem({
        ...firstItem.productId,
        quantity: firstItem.quantity, // <-- Keep as `quantity` so Order_Confirm reads it
        selectedSize: firstItem.size || null,
      });
      setShowOrder(true);
      return;
    }

    // Cash on Delivery (matches Order_Confirm payload schema)
    const orderedItems = [];
    setIsSubmittingCheckout(true);
    try {
      for (const item of cartItems) {
        const product = item.productId;
        if (!product?._id) continue;

        const unitPrice =
          product.discountPrice > 0 && product.discountPrice < product.price
            ? product.discountPrice
            : product.price;

        const orderPayload = {
          productId: product._id,
          quantity: item.quantity,
          size: item.size || null,
          Address: checkoutAddress, // <-- Capital 'A' to match backend
          paymentType: "COD",
          paymentStatus: "Pending",
          orderStatus: "Placed",
          totalAmount: unitPrice * item.quantity,
        };

        await placeOrderMutation.mutateAsync(orderPayload);
        orderedItems.push(item);
      }

      await clearOrderedCartItems(orderedItems);
      setCheckoutSuccess(true);
    } catch (err) {
      if (orderedItems.length > 0) {
        await clearOrderedCartItems(orderedItems);
      } else {
        queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      }
      setCheckoutError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to place order. Please try again.",
      );
    } finally {
      setIsSubmittingCheckout(false);
    }
  };
  // ── Render guards ─────────────────────────────────────────────────────────
  if (authLoading || (userId && cartLoading)) {
    return <p className="p-6 text-center">Loading cart...</p>;
  }

  // if (!userId) {
  //   return <p className="p-6 text-center">Please log in to view your cart.</p>;
  // }

  if (isError) {
    return <p className="p-6 text-center text-red-600">{error.message}</p>;
  }

  // const cartItems = data?.data?.items || [];

  // Calculate total using discounted price when available
  const subtotal = cartItems.reduce((total, item) => {
    const product = item.productId;

    if (!product) return total;

    const price =
      product.discountPrice > 0 ? product.discountPrice : product.price;

    return total + price * item.quantity;
  }, 0);
  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const isCheckoutPending =
    isSubmittingCheckout ||
    placeOrderMutation.isPending ||
    deleteCartMutation.isPending;

  const handleRemoveCartItem = (item) => {
    if (userId) {
      // Logged-in user: remove from MongoDB
      deleteCartMutation.mutate({
        userId: userId,
        productId: item.productId._id,
      });
    } else {
      // Guest user: remove from localStorage
      const updatedCart = guestCart.filter(
        (cartItem) => cartItem.productId._id !== item.productId._id,
      );

      localStorage.setItem("cart", JSON.stringify(updatedCart));
      setGuestCart(updatedCart);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">My Cart</h1>

        <p className="mb-8 text-gray-500">
          {cartItems.length} products · {totalQuantity} items
        </p>

        {cartItems.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Your cart is empty
            </h2>
            <p className="mt-2 text-gray-500">Add products to see them here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="space-y-4 lg:col-span-2">
              {cartItems.map((item) => {
                const product = item.productId;

                if (!product) return null;

                const price =
                  product.discountPrice > 0
                    ? product.discountPrice
                    : product.price;

                const originalPrice = product.price;
                const itemTotal = price * item.quantity;

                return (
                  <div
                    key={`${item.productId?._id}-${item.size || "no-size"}`}
                    className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
                  >
                    <Link
                      href={`Admin/Product_management/Product_Containers_Display?id=${product._id}`}
                    >
                      <div className="h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:h-36 sm:w-36">
                        <img
                          src={product.images?.[0]?.url || "/placeholder.png"}
                          alt={product.title}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <h2 className="line-clamp-2 text-lg font-semibold text-gray-900">
                        {product.title}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        Brand: {product.brand}
                      </p>

                      {item.size && (
                        <p className="mt-1 inline-flex w-fit items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          Size: {item.size}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-lg font-bold text-gray-900">
                          ₹{price.toLocaleString("en-IN")}
                        </span>

                        {price < originalPrice && (
                          <span className="text-sm text-gray-400 line-through">
                            ₹{originalPrice.toLocaleString("en-IN")}
                          </span>
                        )}

                        {price < originalPrice && (
                          <span className="text-sm font-medium text-green-700">
                            {Math.round(
                              ((originalPrice - price) / originalPrice) * 100,
                            )}
                            % off
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-sm text-gray-600">Quantity:</span>

                        <div className="flex items-center rounded-lg border border-gray-300">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.quantity > 1) {
                                updateQuantityMutation.mutate({
                                  userId,
                                  productId: item.productId._id,
                                  quantity: item.quantity - 1,
                                });
                              }
                            }}
                            disabled={
                              item.quantity <= 1 ||
                              updateQuantityMutation.isPending
                            }
                            className="px-3 py-1 text-lg font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="min-w-10 text-center font-medium">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              updateQuantityMutation.mutate({
                                userId,
                                productId: item.productId._id,
                                quantity: item.quantity + 1,
                              });
                            }}
                            disabled={updateQuantityMutation.isPending}
                            className="px-3 py-1 text-lg font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCartItem(item)}
                          disabled={!!userId && deleteCartMutation.isPending}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <span className="material-icons">delete_outline</span>
                          Remove
                        </button>
                      </div>

                      <div className="mt-auto pt-3 text-right font-semibold text-gray-900">
                        Subtotal: ₹{itemTotal.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
              <h2 className="border-b pb-4 text-xl font-bold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-4 space-y-3">
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Total items</span>
                  <span>{totalQuantity}</span>
                </div>

                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Original price</span>
                  <span>
                    ₹
                    {cartItems
                      .reduce(
                        (sum, item) =>
                          sum + (item.productId?.price || 0) * item.quantity,
                        0,
                      )
                      .toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-green-700">
                  <span>You save</span>
                  <span>
                    ₹
                    {cartItems
                      .reduce((sum, item) => {
                        const product = item.productId;
                        if (!product) return sum;

                        const price =
                          product.discountPrice > 0
                            ? product.discountPrice
                            : product.price;

                        return sum + (product.price - price) * item.quantity;
                      }, 0)
                      .toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t pt-4 text-lg font-bold text-gray-900">
                  <span>Total amount</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>

                <button
                  type="button"
                  className="mt-3 w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white transition hover:bg-orange-600"
                  onClick={() => {
                    if (!userId) {
                      setShowLoginAlert(true);
                      return;
                    }

                    setCheckoutError("");
                    setCheckoutSuccess(false);
                    setShowCheckout(true);
                  }}
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {showLoginAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl">
            <span className="material-icons text-5xl text-orange-500">
              lock
            </span>

            <h2 className="mt-3 text-xl font-bold text-gray-800">
              Login Required
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Please log in first to place your order.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowLoginAlert(false)}
                className="w-1/2 rounded-lg border border-gray-300 px-4 py-2 text-gray-700"
              >
                Cancel
              </button>

              <Link
                href="/User_Profile/Login"
                className="w-1/2 rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* ── Checkout Modal ──────────────────────────────────────────────── */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl my-8">
            {checkoutSuccess ? (
              // Success state
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                  <span className="material-icons text-3xl text-green-600">
                    check_circle
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">
                  Orders Placed!
                </h2>
                <p className="text-sm text-slate-500 mb-6">
                  All your cart items have been ordered successfully. Your cart
                  has been cleared.
                </p>
                <button
                  onClick={() => {
                    setShowCheckout(false);
                    setCheckoutSuccess(false);
                  }}
                  className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-slate-800">
                    Delivery & Payment
                  </h2>
                  <button
                    onClick={() => setShowCheckout(false)}
                    disabled={isCheckoutPending}
                    className="text-slate-400 hover:text-red-500 disabled:opacity-50"
                  >
                    <span className="material-icons">close</span>
                  </button>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-3">
                  {[
                    {
                      label: "Street / House No.",
                      name: "street",
                      placeholder: "123 Main Street",
                    },
                    { label: "City", name: "city", placeholder: "Mumbai" },
                    {
                      label: "State",
                      name: "state",
                      placeholder: "Maharashtra",
                    },
                    { label: "Country", name: "country", placeholder: "India" },
                    {
                      label: "Pincode",
                      name: "pincode",
                      placeholder: "400001",
                    },
                    {
                      label: "Mobile No.",
                      name: "mobileNo",
                      placeholder: "9876543210",
                    },
                  ].map(({ label, name, placeholder }) => (
                    <div key={name}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {label}
                      </label>
                      <input
                        name={name}
                        value={checkoutAddress[name]}
                        onChange={handleAddressChange}
                        placeholder={placeholder}
                        required
                        className="w-full rounded-xl border border-slate-200 py-2 px-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200"
                      />
                    </div>
                  ))}

                  {/* Payment method */}
                  <div>
                    <p className="text-xs font-semibold text-slate-700 mb-2">
                      Payment Method
                    </p>
                    <div className="flex gap-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentType"
                          value="COD"
                          checked={paymentType === "COD"}
                          onChange={(e) => setPaymentType(e.target.value)}
                        />
                        <span className="text-sm font-medium">
                          Cash on Delivery
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentType"
                          value="UPI"
                          checked={paymentType === "UPI"}
                          onChange={(e) => setPaymentType(e.target.value)}
                        />
                        <span className="text-sm font-medium">UPI</span>
                      </label>
                    </div>
                    {paymentType === "UPI" && (
                      <p className="mt-1 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-1.5">
                        UPI orders will be marked as Pending until payment is
                        verified.
                      </p>
                    )}
                  </div>

                  {/* Order summary preview */}
                  <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    <p className="font-semibold mb-1">Order Summary</p>
                    <p>
                      {cartItems.length} product type(s) · {totalQuantity}{" "}
                      item(s)
                    </p>
                    <p className="font-bold text-slate-800 mt-1">
                      Total: ₹{subtotal.toLocaleString("en-IN")}
                    </p>
                  </div>

                  {checkoutError && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <span className="material-icons text-sm">
                        error_outline
                      </span>
                      {checkoutError}
                    </p>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCheckout(false)}
                      disabled={isCheckoutPending}
                      className="w-1/2 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isCheckoutPending}
                      className="w-1/2 rounded-xl bg-orange-500 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                      {isCheckoutPending ? "Placing Orders…" : "Place Orders"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      {showOrder && selectedCartItem && (
        <Order_Confirm
          paymentType={paymentType}
          product={selectedCartItem}
          cartItems={cartItems}
          cartSubtotal={subtotal}
          user={authData?.user?.email || null}
          address={checkoutAddress}
          onClose={() => {
            setShowOrder(false);
            setSelectedCartItem(null);
          }}
          onConfirmOrder={async () => {
            await clearOrderedCartItems(cartItems);
            setCheckoutSuccess(true);
          }}
        />
      )}
    </div>
  );
};

export default Page;
