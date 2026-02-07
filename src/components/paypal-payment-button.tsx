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
  onPaymentSuccess: (transaction: Transaction) => void;
  disabled?: boolean;
};

export function PayPalPaymentButton({
  amount,
  onPaymentSuccess,
  disabled,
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
    });
  };

  const onApprove = async (data: OnApproveData, actions: OnApproveActions) => {
    if (!actions.order) {
      toast({
        title: "PayPal Error",
        description: "Order could not be processed. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
      return;
    }

    try {
      const details = await actions.order.capture();
      const verification = await verifyPayPalOrder(details.id, amount);

      if (!verification.success) {
        throw new Error(verification.message || "PayPal order verification failed.");
      }

      const newTransaction: Transaction = {
        id: details.id,
        amount: parseFloat(details.purchase_units[0].amount.value),
        cardLast4: "",
        cardBrand: "paypal",
        date: new Date(details.create_time),
        status: "Success",
      };
      onPaymentSuccess(newTransaction);
      
      toast({
        title: "PayPal Payment Successful",
        description: `Transaction ID: ${details.id}.`,
        className: "bg-accent text-accent-foreground border-green-400",
      });

    } catch (error) {
      console.error("PayPal capture error:", error);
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

  const isAnySpinnerActive = isPending || isProcessing;

  return (
    <div className="relative">
      {isAnySpinnerActive && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-background/80">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-primary" />
        </div>
      )}
      <PayPalButtons
        style={{ layout: "vertical", color: "blue", shape: "rect", label: "paypal", height: 48 }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={onError}
        onCancel={onCancel}
        disabled={disabled || isProcessing || isPending}
        forceReRender={[amount, disabled]}
      />
    </div>
  );
}
