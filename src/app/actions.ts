"use server";

import type { PaymentFormValues } from "@/lib/schema";

export async function processPayment(data: PaymentFormValues) {
  console.log("Processing payment for:", data.name, "Amount:", data.amount);

  // Simulate network delay and payment gateway processing
  await new Promise(resolve => setTimeout(resolve, 2000));

  // In a real app, you'd interact with a payment provider like Stripe here.
  // We'll simulate a successful transaction.
  
  const success = true;

  if (success) {
    return {
      success: true,
      transactionId: `txn_${Date.now()}`,
      message: "Payment successful!",
    };
  } else {
    // This block is for demonstrating failure cases.
    return {
      success: false,
      message: "Payment failed. Please check your card details.",
    };
  }
}
