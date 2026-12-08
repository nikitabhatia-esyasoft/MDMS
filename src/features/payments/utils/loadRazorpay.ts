import type { RazorpayConstructor } from "../types/razorpay";

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

const SCRIPT_ID = "mdms-razorpay-checkout";

let loadingPromise: Promise<RazorpayConstructor> | null = null;

export function loadRazorpay(): Promise<RazorpayConstructor> {
  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = new Promise<RazorpayConstructor>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);

    existing?.remove();

    const script = document.createElement("script");

    script.id = SCRIPT_ID;

    script.src = SCRIPT_URL;

    script.async = true;

    let settled = false;

    const timeout = window.setTimeout(
      () => fail("Razorpay Checkout took too long to load."),
      15000,
    );

    function cleanup() {
      window.clearTimeout(timeout);

      script.onload = null;

      script.onerror = null;
    }

    function fail(message: string) {
      if (settled) return;

      settled = true;

      cleanup();

      script.remove();

      reject(new Error(message));
    }

    script.onload = () => {
      if (settled) return;

      if (!window.Razorpay) {
        fail("Razorpay Checkout is unavailable.");

        return;
      }

      settled = true;

      cleanup();

      resolve(window.Razorpay);
    };

    script.onerror = () => {
      fail(
        "Unable to load Razorpay Checkout. " +
          "Check your internet connection.",
      );
    };

    document.head.appendChild(script);
  }).catch((error: unknown) => {
    loadingPromise = null;

    throw error;
  });

  return loadingPromise;
}
