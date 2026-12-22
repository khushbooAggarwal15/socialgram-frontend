const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const loadScript = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("Couldn't open the payment window. Please try again."));
    };
    document.body.appendChild(script);
  });

/** Opens Razorpay. Resolves with the result, or null if it was closed. */
export const payWithRazorpay = async (order, { name, description, user }) => {
  await loadScript();
  return new Promise((resolve) => {
    new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name,
      description,
      prefill: {
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
      },
      handler: (response) =>
        resolve({
          orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        }),
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
};
