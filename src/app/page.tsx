"use client";

import { useState } from "react";
import type { Transaction } from "@/lib/types";
import { PaymentForm } from "@/components/payment-form";
import { TransactionHistory } from "@/components/transaction-history";
import { Logo } from "@/components/logo";
import { Separator } from "@/components/ui/separator";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";

// Make sure to call `loadStripe` outside of a component’s render to avoid
// recreating the `Stripe` object on every render.
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const handleNewTransaction = (transaction: Transaction) => {
    setTransactions((prev) => [transaction, ...prev]);
  };

  const paypalOptions = {
    clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "test",
    currency: "USD",
    intent: "capture",
  };

  return (
    <PayPalScriptProvider options={paypalOptions}>
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8 md:px-6 md:py-12">
          <header className="mb-8 flex flex-col items-center text-center md:mb-12">
            <Logo />
            <p className="mt-2 max-w-md text-muted-foreground">
              A simple, secure, and reliable way to process payments online.
            </p>
          </header>

          <div className="mx-auto grid max-w-4xl gap-12">
            <Elements stripe={stripePromise}>
              <PaymentForm onPaymentSuccess={handleNewTransaction} />
            </Elements>
            <Separator />
            <TransactionHistory transactions={transactions} />
          </div>
        </main>
        <footer className="py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} PayNow. All Rights Reserved.
        </footer>
      </div>
    </PayPalScriptProvider>
  );
}
