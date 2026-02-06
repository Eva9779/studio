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
      const details = await actions.order.capture();
      // In a real application, you would send the `details` object to your server
      // for verification and to fulfill the order.
      console.log("Payment successful:", details);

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
      console.error("PayPal capture error:", error);
      toast({
        title: "PayPal Payment Failed",
        description: "Something went wrong while capturing the payment.",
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
