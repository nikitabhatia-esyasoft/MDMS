import { useEffect, useRef, useState } from "react";

import { getApiError } from "../../../services/apiError";

import { useToast } from "../../../shared/toast/useToast";

import { loadRazorpay } from "../utils/loadRazorpay";
import { createPaymentOrder, verifyPayment } from "../services/paymentService";

import type {
  CheckoutState,
  PaymentOrderResponse,
  PaymentVerificationRequest,
} from "../types/payment";

import type {
  RazorpayInstance,
  RazorpayCheckoutOptions,
} from "../types/razorpay";

export function useRazorpayCheckout(billId: string, onPaid?: () => void) {
  const { showToast } = useToast();

  const [state, setState] = useState<CheckoutState>("idle");

  const [message, setMessage] = useState("");

  const [order, setOrder] = useState<PaymentOrderResponse | null>(null);

  const [verificationDetails, setVerificationDetails] =
    useState<PaymentVerificationRequest | null>(null);

  const busyRef = useRef(false);

  const controllerRef = useRef<AbortController | null>(null);

  const checkoutRef = useRef<RazorpayInstance | null>(null);

  const verificationRef = useRef<PaymentVerificationRequest | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();

      controllerRef.current = null;

      const checkout = checkoutRef.current;

      checkoutRef.current = null;

      checkout?.close();

      busyRef.current = false;

      verificationRef.current = null;
    };
  }, []);

  async function submitVerification(details: PaymentVerificationRequest) {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;

    const controller = new AbortController();

    controllerRef.current = controller;

    setState("verifying");

    setMessage("Verifying payment securely...");

    try {
      const result = await verifyPayment(details, controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      if (
        !result.billPaid ||
        result.billId !== billId ||
        result.paymentOrderId !== details.paymentOrderId
      ) {
        throw new Error("Payment settlement is not confirmed.");
      }

      setState("paid");

      setMessage("Payment verified successfully.");

      verificationRef.current = null;

      setVerificationDetails(null);

      showToast("Payment successful. Your bill is paid.", "success");

      onPaid?.();
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      setState("awaiting-verification");

      setMessage(
        getApiError(
          error,
          "Payment verification is pending. " + "Do not pay again.",
        ),
      );

      showToast("Payment verification pending.", "warning");
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        busyRef.current = false;
      }
    }
  }

  function retryVerification() {
    const details = verificationRef.current;

    if (details?.razorpayPaymentId && details.razorpaySignature) {
      void submitVerification(details);
    }
  }

  async function startCheckout() {
    if (!billId || busyRef.current || verificationRef.current) {
      return;
    }

    busyRef.current = true;

    const controller = new AbortController();

    controllerRef.current = controller;

    setMessage("");

    setOrder(null);

    setState("loading-script");

    let terminal = false;

    let paymentFailed = false;

    function finish(nextState: CheckoutState, nextMessage: string) {
      if (terminal || controller.signal.aborted) {
        return;
      }

      terminal = true;

      busyRef.current = false;

      controllerRef.current = null;

      checkoutRef.current = null;

      setState(nextState);

      setMessage(nextMessage);
    }

    try {
      const Razorpay = await loadRazorpay();

      if (controller.signal.aborted) {
        return;
      }

      setState("creating-order");

      const paymentOrder = await createPaymentOrder(billId, controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      if (
        paymentOrder.billId !== billId ||
        !paymentOrder.id ||
        !paymentOrder.keyId.startsWith("rzp_test_") ||
        !paymentOrder.razorpayOrderId.startsWith("order_") ||
        paymentOrder.currency !== "INR" ||
        paymentOrder.status !== "Created" ||
        !Number.isSafeInteger(paymentOrder.amountInPaise) ||
        paymentOrder.amountInPaise < 100
      ) {
        throw new Error("Invalid test payment order received.");
      }

      setOrder(paymentOrder);

      const options: RazorpayCheckoutOptions = {
        key: paymentOrder.keyId,

        amount: paymentOrder.amountInPaise,

        currency: paymentOrder.currency,

        name: "MDMS",

        description: "Electricity bill payment",

        order_id: paymentOrder.razorpayOrderId,

        handler: (response) => {
          if (terminal || controller.signal.aborted) {
            return;
          }

          if (
            response.razorpay_order_id !== paymentOrder.razorpayOrderId ||
            !response.razorpay_payment_id ||
            !response.razorpay_signature
          ) {
            finish(
              "awaiting-verification",
              "Unexpected payment response. " +
                "Do not pay again until " +
                "the transaction is reviewed.",
            );

            verificationRef.current = {
              paymentOrderId: paymentOrder.id,
              razorpayOrderId: paymentOrder.razorpayOrderId,
              razorpayPaymentId: "",
              razorpaySignature: "",
            };

            showToast("Payment requires reconciliation.", "warning");

            return;
          }

          const details: PaymentVerificationRequest = {
            paymentOrderId: paymentOrder.id,

            razorpayOrderId: response.razorpay_order_id,

            razorpayPaymentId: response.razorpay_payment_id,

            razorpaySignature: response.razorpay_signature,
          };

          verificationRef.current = details;

          setVerificationDetails(details);

          finish(
            "awaiting-verification",
            "Payment received. Verifying with backend...",
          );

          void submitVerification(details);

          showToast(
            "Payment response received. " + "Verification pending.",
            "warning",
          );
        },

        modal: {
          confirm_close: true,

          escape: true,

          backdropclose: false,

          ondismiss: () => {
            if (terminal || controller.signal.aborted) {
              return;
            }

            if (paymentFailed) {
              finish(
                "failed",
                "Payment was unsuccessful. " +
                  "Check the transaction status " +
                  "before attempting payment again.",
              );

              return;
            }

            finish(
              "dismissed",
              "Checkout closed. " +
                "No successful payment " +
                "has been verified.",
            );

            showToast("Payment checkout closed.", "warning");
          },
        },

        retry: {
          enabled: true,
        },

        theme: {
          color: "#2563eb",
        },
      };

      const checkout = new Razorpay(options);

      checkoutRef.current = checkout;

      checkout.on("payment.failed", () => {
        if (terminal || controller.signal.aborted) {
          return;
        }

        paymentFailed = true;

        setMessage(
          "Payment attempt failed. " +
            "You may retry within Razorpay " +
            "Checkout if available.",
        );

        showToast("Payment attempt unsuccessful.", "error");
      });

      setState("checkout-open");

      checkout.open();
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      const errorMessage = getApiError(error, "Unable to initiate payment.");

      const checkout = checkoutRef.current;

      finish("failed", errorMessage);

      checkout?.close();

      showToast(errorMessage, "error");
    }
  }

  const loading =
    state === "loading-script" ||
    state === "creating-order" ||
    state === "verifying";

  const checkoutOpen = state === "checkout-open";

  const awaitingVerification = state === "awaiting-verification";

  return {
    state,
    message,
    order,
    verificationDetails,
    loading,
    checkoutOpen,
    awaitingVerification,
    startCheckout,
    retryVerification,
  };
}
