"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DollarSign, Loader2, User } from "lucide-react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { paymentSchema, type PaymentFormValues } from "@/lib/schema";
import { createPaymentIntent } from "@/app/actions";
import type { Transaction, CardBrand } from "@/lib/types";
import { PayPalPaymentButton } from "./paypal-payment-button";

type PaymentFormProps = {
  onPaymentSuccess: (transaction: Transaction) => void;
};

const cardElementOptions = {
  style: {
    base: {
      color: "hsl(var(--foreground))",
      fontFamily: "Inter, sans-serif",
      fontSmoothing: "antialiased",
      fontSize: "16px",
      "::placeholder": {
        color: "hsl(var(--muted-foreground))",
      },
    },
    invalid: {
      fontFamily: "Inter, sans-serif",
      color: "hsl(var(--destructive))",
      iconColor: "hsl(var(--destructive))",
    },
  },
};

export function PaymentForm({ onPaymentSuccess }: PaymentFormProps) {
  const { toast } = useToast();
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);


  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      name: "",
      amount: "",
    },
  });

  const amount = form.watch("amount");
  const isAmountValid = Number(amount) >= 0.5;

  const onSubmit = async (data: PaymentFormValues) => {
    if (!stripe || !elements) {
      toast({
        title: "Stripe not loaded",
        description: "Please wait a moment and try again.",
        variant: "destructive",
      });
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      toast({
        title: "Card details not found",
        description: "Please ensure your card details are correct.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    // 1. Create a PaymentIntent on the server
    const { clientSecret, error: intentError } = await createPaymentIntent(
      Number(data.amount)
    );

    if (intentError || !clientSecret) {
      toast({
        title: "Payment Error",
        description: intentError || "Could not create payment intent.",
        variant: "destructive",
      });
      setIsProcessing(false);
      return;
    }

    // 2. Confirm the payment on the client
    const { error, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: data.name,
          },
        },
      }
    );

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } else if (paymentIntent.status === "succeeded") {
      const charge = paymentIntent.charges.data[0];
      const newTransaction: Transaction = {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        cardLast4: charge.payment_method_details?.card?.last4 || "",
        cardBrand:
          (charge.payment_method_details?.card?.brand as CardBrand) ||
          "unknown",
        date: new Date(paymentIntent.created * 1000),
        status: "Success",
      };
      onPaymentSuccess(newTransaction);
      toast({
        title: "Payment Successful!",
        description: `Charged $${(paymentIntent.amount / 100).toFixed(2)}`,
        className: "bg-accent text-accent-foreground border-green-400",
      });
      form.reset({ name: data.name, amount: "" });
    }

    setIsProcessing(false);
  };

  const isSubmitting = isProcessing || form.formState.isSubmitting;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Make a Payment</CardTitle>
        <CardDescription>
          Enter your payment details below. All transactions are secure and encrypted.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input placeholder="John Doe" {...field} className="pl-9" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input type="number" placeholder="25.00" {...field} className="pl-9" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormItem>
              <FormLabel>Card Details</FormLabel>
              <div className="rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                 <CardElement options={cardElementOptions} />
              </div>
            </FormItem>

            <Button type="submit" className="w-full text-lg" size="lg" disabled={isSubmitting || !stripe || !elements}>
              {isSubmitting ? (
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
              ) : (
                `Pay $${(Number(form.watch("amount")) || 0).toFixed(2)}`
              )}
            </Button>
          </form>
        </Form>
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Or pay with
            </span>
          </div>
        </div>
        <PayPalPaymentButton
          amount={String(amount)}
          onPaymentSuccess={onPaymentSuccess}
          disabled={!isAmountValid}
        />
      </CardContent>
    </Card>
  );
}
