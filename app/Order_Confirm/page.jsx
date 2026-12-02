"use client";
import axios from "axios";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { checkAuth, Confirm_Order } from "../API/page";
import Restricted_Access from "../Restricted_Access/page";

export default function Order_Confirm({
  product,
  cartItems,
  cartSubtotal,
  user,
  address,
  onClose,
  onConfirmOrder,
  paymentType: initialPaymentType = "COD",
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [paymentType, setPaymentType] = useState(initialPaymentType);
  const [upiPending, setUpiPending] = useState(false);
  const [upiError, setUpiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isCartCheckout = Array.isArray(cartItems) && cartItems.length > 0;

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
    mutateAsync,
    isPending,
    isError,
    error: mutationError,
  } = useMutation({
    mutationFn: Confirm_Order,

    onSuccess: async (data) => {
      if (isCartCheckout) return;

      console.log("Order inserted successfully:", data);

      queryClient.invalidateQueries({ queryKey: ["myOrders"] });
      queryClient.invalidateQueries({ queryKey: ["adminOrders"] });

      if (onConfirmOrder) await onConfirmOrder(data);

      router.push("/My_Orders");
    },

    onError: (error) => {
      console.error(
        "ORDER INSERT ERROR:",
        error.response?.data || error.message,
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

  if (!product && !isCartCheckout) return null;

  const finalPrice = product
    ? product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price
    : 0;

  const computedCartTotal = isCartCheckout
    ? cartItems.reduce((sum, item) => {
        const itemProduct = item?.productId;
        if (!itemProduct) return sum;
        const unit =
          itemProduct.discountPrice > 0 &&
          itemProduct.discountPrice < itemProduct.price
            ? itemProduct.discountPrice
            : itemProduct.price;
        return sum + unit * (item.quantity ?? 1);
      }, 0)
    : 0;

  const effectiveCartTotal =
    typeof cartSubtotal === "number" && cartSubtotal > 0
      ? cartSubtotal
      : computedCartTotal;

  const onConfirmOrder_Product = async () => {
    if (isPending || upiPending || isSubmitting) return;
    setUpiError("");
    const quantity = product?.quantity ?? 1;
    const totalAmount = isCartCheckout
      ? effectiveCartTotal
      : finalPrice * quantity;

    if (paymentType === "UPI") {
      try {
        setUpiPending(true);
        const orderInitPayload = isCartCheckout
          ? {
              productId: cartItems[0]?.productId?._id || product?._id,
              quantity: Number(cartItems[0]?.quantity ?? quantity),
              totalAmount: Number(effectiveCartTotal),
              isCartCheckout: true,
            }
          : {
              productId: product._id,
              quantity: Number(quantity),
            };

        // 1. Create Razorpay order from backend
        const { data } = await axios.post(
          "https://urbenmart-backend.onrender.com/Order/orders",
          orderInitPayload,
          {
            withCredentials: true,
          },
        );

        if (!window.Razorpay) {
          console.error("Razorpay SDK is not loaded");
          setUpiError("Razorpay SDK is not loaded. Please try again.");
          setUpiPending(false);
          return;
        }

        // 2. Razorpay checkout options
        const options = {
          key: "rzp_test_TuYz1KFMlFyQPa",

          amount: data.data.amount,
          currency: data.data.currency,

          name: "Your Store",
          description: isCartCheckout
            ? `${cartItems.length} item(s) from Cart`
            : product.title,

          order_id: data.data.id,

          handler: async (response) => {
            try {
              if (isCartCheckout) {
                // 3. Verify payment & save each cart item individually
                for (const item of cartItems) {
                  const itemProduct = item?.productId;
                  if (!itemProduct?._id) continue;

                  const verification = await axios.post(
                    "https://urbenmart-backend.onrender.com/Order/verify",
                    {
                      ...response,
                      productId: itemProduct._id,
                      quantity: item.quantity ?? 1,
                      size: item.size || null,
                      Address: address,
                    },
                    {
                      withCredentials: true,
                    },
                  );

                  if (!verification.data?.success) {
                    throw new Error(
                      verification.data?.message ||
                        `Failed to verify order for ${itemProduct.title}`,
                    );
                  }
                }

                queryClient.invalidateQueries({ queryKey: ["myOrders"] });
                queryClient.invalidateQueries({ queryKey: ["adminOrders"] });

                if (onConfirmOrder) {
                  await onConfirmOrder();
                }

                onClose();
              } else {
                // Single-product flow
                const verification = await axios.post(
                  "https://urbenmart-backend.onrender.com/Order/verify",
                  {
                    ...response,

                    productId: product._id,
                    quantity,
                    size: product.selectedSize || null,
                    Address: address,
                  },
                  {
                    withCredentials: true,
                  },
                );

                // 4. Successful verification and order insertion
                if (verification.data.success) {
                  console.log("Order placed successfully", verification.data);

                  queryClient.invalidateQueries({ queryKey: ["myOrders"] });
                  queryClient.invalidateQueries({ queryKey: ["adminOrders"] });

                  if (onConfirmOrder) {
                    await onConfirmOrder(verification.data);
                  }

                  onClose();
                }
              }
            } catch (error) {
              console.error(
                "Payment verification failed:",
                error.response?.data || error.message,
              );
              setUpiError(
                error.response?.data?.message ||
                  error.message ||
                  "Payment verification failed.",
              );
            } finally {
              setUpiPending(false);
            }
          },

          modal: {
            ondismiss: () => {
              setUpiPending(false);
            },
          },

          theme: {
            color: "#96fff6",
          },
        };

        // 5. Open Razorpay
        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", (response) => {
          console.log("Payment failed:", response.error);
          setUpiError(response.error?.description || "Payment failed.");
          setUpiPending(false);
        });

        razorpay.open();
      } catch (error) {
        console.log(
          "Payment initialization failed:",
          error.response?.data || error.message,
        );
        setUpiError(
          error.response?.data?.message ||
            error.message ||
            "Payment initialization failed.",
        );
        setUpiPending(false);
      }

      return;
    }

    // Cash on Delivery
    if (paymentType === "COD") {
      if (isCartCheckout) {
        setIsSubmitting(true);
        try {
          for (const item of cartItems) {
            const itemProduct = item?.productId;
            if (!itemProduct?._id) continue;

            const unit =
              itemProduct.discountPrice > 0 &&
              itemProduct.discountPrice < itemProduct.price
                ? itemProduct.discountPrice
                : itemProduct.price;

            const orderPayload = {
              productId: itemProduct._id,
              quantity: item.quantity ?? 1,
              size: item.size || null,
              Address: address,
              paymentType: "COD",
              paymentStatus: "Pending",
              orderStatus: "Placed",
              totalAmount: unit * (item.quantity ?? 1),
            };

            await mutateAsync(orderPayload);
          }

          queryClient.invalidateQueries({ queryKey: ["myOrders"] });
          queryClient.invalidateQueries({ queryKey: ["adminOrders"] });

          if (onConfirmOrder) {
            await onConfirmOrder();
          }

          onClose();
        } catch (error) {
          console.error(
            "Cart COD order failed:",
            error.response?.data || error.message,
          );
        } finally {
          setIsSubmitting(false);
        }
        return;
      }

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
        {isCartCheckout ? (
          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-800">
              Cart Items ({cartItems.length})
            </h3>
            <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto text-sm text-slate-600">
              {cartItems.map((item) => {
                const itemProduct = item?.productId;
                if (!itemProduct) return null;
                const unit =
                  itemProduct.discountPrice > 0 &&
                  itemProduct.discountPrice < itemProduct.price
                    ? itemProduct.discountPrice
                    : itemProduct.price;
                return (
                  <div
                    key={item._id || itemProduct._id}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate">
                      {itemProduct.title} &times; {item.quantity ?? 1}
                      {item.size ? ` · Size: ${item.size}` : ""}
                    </span>
                    <span className="shrink-0 font-medium text-slate-800">
                      ₹{(unit * (item.quantity ?? 1)).toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 border-t border-slate-200 pt-2 text-lg font-bold text-emerald-700">
              Total: ₹{effectiveCartTotal.toLocaleString("en-IN")}
            </p>
          </div>
        ) : (
          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-800">{product.title}</h3>

            <p className="mt-1 text-sm text-slate-500">{product.Description}</p>

            {product.selectedSize && (
              <p className="mt-1 text-xs font-semibold text-slate-600">
                Size: {product.selectedSize}
              </p>
            )}

            <p className="mt-2 text-lg font-bold text-emerald-700">
              ₹{finalPrice} &times; {product.quantity ?? 1} = ₹
              {finalPrice * (product.quantity ?? 1)}
            </p>
          </div>
        )}

        {/* Delivery Address */}
        <div className="mt-4">
          <h3 className="font-semibold text-slate-800">Delivery Address</h3>

          <p className="mt-2 text-sm text-slate-600">{address?.street || ""}</p>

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

            <span className="material-icons text-emerald-700">payments</span>

            <span className="text-sm font-medium">Cash on Delivery</span>
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:border-emerald-600">
            <input
              type="radio"
              name="payment"
              value="UPI"
              checked={paymentType === "UPI"}
              onChange={(e) => setPaymentType(e.target.value)}
            />

            <span className="material-icons text-blue-600">credit_card</span>

            <span className="text-sm font-medium">UPI / Online Payment</span>
          </label>

          {paymentType === "UPI" && (
            <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              UPI orders will be marked as <strong>Pending</strong> until
              payment is verified.
            </p>
          )}
        </div>

        {/* Mutation / UPI Error */}
        {(isError || upiError) && (
          <p className="mt-3 text-sm text-red-600">
            {upiError ||
              mutationError?.message ||
              "Something went wrong. Please try again."}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            disabled={isPending || upiPending || isSubmitting}
            className="w-1/2 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirmOrder_Product}
            disabled={isPending || upiPending || isSubmitting}
            className="w-1/2 rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending || upiPending || isSubmitting
              ? "Placing…"
              : "Confirm Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
