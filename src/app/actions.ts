"use server";

import Stripe from "stripe";
import type { PaymentFormValues } from "@/lib/schema";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-04-10",
});

export async function createPaymentIntent(data: PaymentFormValues) {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(data.amount * 100), // amount in cents
      currency: "usd",
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return {
      success: true,
      clientSecret: paymentIntent.client_secret,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    console.error("Error creating payment intent:", error);
    return {
      success: false,
      message,
    };
  }
}

/**
 * Verifies a PayPal order on the server to prevent fraudulent transactions.
 * In a real application, this function would make a secure call to the PayPal API.
 * @param orderId The ID of the PayPal order.
 * @returns An object indicating success or failure.
 */
export async function verifyPayPalOrder(orderId: string) {
  // This is a placeholder for server-side verification.
  // DO NOT trust the client-side confirmation alone in a production environment.
  console.log(`Verifying PayPal order ${orderId} on the server.`);

  // To implement this, you would:
  // 1. Get an access token from PayPal using your Client ID and Secret Key.
  //    (See PayPal's documentation for the /v1/oauth2/token endpoint)
     const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
     const secretKey = process.env.PAYPAL_SECRET_KEY;
     console.log('Using PayPal credentials:', { clientId: !!clientId, secretKey: !!secretKey });

  // 2. Use the access token to call PayPal's Orders API to "capture" the payment for the order.
  //    (See PayPal's documentation for the /v2/checkout/orders/{id}/capture endpoint)
  
  // 3. If the capture is successful, the payment is verified.
  //    You can then update your database and confirm the order to the user.

  // For this prototype, we'll simulate a successful verification.
  const isVerified = true;

  if (isVerified) {
    console.log(`Order ${orderId} successfully verified and captured.`);
    return { success: true, message: `Order ${orderId} verified.` };
  } else {
    console.error(`Failed to verify PayPal order ${orderId}.`);
    return { success: false, message: `Could not verify order ${orderId}.` };
  }
}
