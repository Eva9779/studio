"use client";

import {
  PayPalButtons,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import type {
  CreateOrderData,
  CreateOrderActions,
  OnApproveData,
  OnApproveActions,
} from "@paypal/paypal-js";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Transaction } from "@/lib/types";
import { verifyPayPalOrder } from "@/app/actions";

type PayPalPaymentButtonProps = {
  amount: string;
  email: string;
  onPaymentSuccess: (transaction: Transaction) => void;
};

export function PayPalPaymentButton({
  amount,
  email,
  onPaymentSuccess,
}: PayPalPaymentButtonProps) {
  const [{ isPending }] = usePayPalScriptReducer();
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const createOrder = (data: CreateOrderData, actions: CreateOrderActions) => {
    setIsProcessing(true);
    // Basic validation
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount to pay.",
        variant: "destructive",
      });
      setIsProcessing(false);
      return Promise.reject(new Error("Invalid amount"));
    }

    return actions.order.create({
      purchase_units: [
        {
          amount: {
            value: amount,
          },
        },
      ],
      payer: {
        email_address: email,
      },
    });
  };

  const onApprove = async (data: OnApproveData, actions: OnApproveActions) => {
    if (!actions.order) {
      setIsProcessing(false);
      return Promise.reject("Order actions not available");
    }

    try {
      // The order is captured on the client side by PayPal's script
      const details = await actions.order.capture();
      
      // IMPORTANT: Server-side verification step
      // This is crucial for a production environment to prevent fraud.
      const verification = await verifyPayPalOrder(details.id);

      if (!verification.success) {
        throw new Error(verification.message || "PayPal order verification failed.");
      }

      // If verification is successful, proceed with UI updates
      console.log("Payment successful and verified:", details);

      const newTransaction: Transaction = {
        id: details.id,
        amount: parseFloat(details.purchase_units[0].amount.value),
        cardLast4: "",
        cardBrand: "paypal",
        date: new Date(details.create_time),
        email: details.payer.email_address || email,
        status: "Success",
      };
      onPaymentSuccess(newTransaction);

      toast({
        title: "PayPal Payment Successful",
        description: `Transaction ID: ${details.id}`,
        variant: "default",
        className: "bg-accent text-accent-foreground border-green-400",
      });
    } catch (error) {
      console.error("PayPal capture or verification error:", error);
      const errorMessage = error instanceof Error ? error.message : "Something went wrong.";
      toast({
        title: "PayPal Payment Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const onError = (err: any) => {
    console.error("PayPal button error:", err);
    toast({
      title: "PayPal Error",
      description: "An error occurred with the PayPal button. Please try again.",
      variant: "destructive",
    });
    setIsProcessing(false);
  };

  const onCancel = () => {
    setIsProcessing(false);
    toast({
      title: "Payment Cancelled",
      description: "You have cancelled the PayPal payment.",
    });
  };

  return (
    <div className="relative">
      {(isPending || isProcessing) && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-background/80">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      <PayPalButtons
        style={{ layout: "vertical", color: "blue", shape: "rect", label: "paypal" }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={onError}
        onCancel={onCancel}
        disabled={isProcessing || isPending}
        forceReRender={[amount, email]}
      />
    </div>
  );
}
