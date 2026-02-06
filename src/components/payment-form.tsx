"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DollarSign, Loader2, User, Mail, CreditCard, Calendar, Lock } from "lucide-react";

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
import { processPayment } from "@/app/actions";
import type { CardBrand, Transaction } from "@/lib/types";
import { Icons, CardIcon } from "@/components/icons";
import { PayPalPaymentButton } from "./paypal-payment-button";

type PaymentFormProps = {
  onPaymentSuccess: (transaction: Transaction) => void;
};

export function PaymentForm({ onPaymentSuccess }: PaymentFormProps) {
  const [cardBrand, setCardBrand] = useState<CardBrand>("unknown");
  const { toast } = useToast();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      name: "",
      email: "",
      amount: undefined,
      cardNumber: "",
      expiryDate: "",
      cvv: "",
    },
  });

  const { isSubmitting } = form.formState;
  const amount = form.watch("amount");
  const email = form.watch("email");
  const isAmountValid = (amount || 0) >= 0.5;


  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    let formattedValue = value.replace(/(.{4})/g, "$1 ").trim();
    if (formattedValue.length > 19) {
      formattedValue = formattedValue.substring(0, 19);
    }
    form.setValue("cardNumber", formattedValue, { shouldValidate: true });

    if (/^4/.test(value)) setCardBrand("visa");
    else if (/^5[1-5]/.test(value)) setCardBrand("mastercard");
    else if (/^3[47]/.test(value)) setCardBrand("amex");
    else setCardBrand("unknown");
  };
  
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
    } else if (value.length > 4) {
      value = value.slice(0, 5);
    }
    form.setValue("expiryDate", value, { shouldValidate: true });
  };

  const onSubmit = async (data: PaymentFormValues) => {
    try {
      const result = await processPayment(data);
      if (result.success) {
        const newTransaction: Transaction = {
          id: result.transactionId!,
          amount: data.amount,
          cardLast4: data.cardNumber.slice(-4),
          cardBrand: cardBrand,
          date: new Date(),
          email: data.email,
          status: "Success",
        };
        onPaymentSuccess(newTransaction);
        toast({
          title: "Payment Successful",
          description: `A confirmation has been sent to ${data.email}.`,
          variant: "default",
          className: "bg-accent text-accent-foreground border-green-400"
        });
        form.reset();
        setCardBrand('unknown');
      } else {
        toast({
          title: "Payment Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "An Error Occurred",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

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
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <FormControl>
                        <Input placeholder="you@example.com" {...field} className="pl-9" />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
            
            <FormField
              control={form.control}
              name="cardNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card Number</FormLabel>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input {...field} onChange={handleCardNumberChange} placeholder="0000 0000 0000 0000" className="pl-9" />
                    </FormControl>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                       <CardIcon brand={cardBrand} />
                    </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                     <div className="relative">
                       <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                          <Input {...field} onChange={handleExpiryChange} placeholder="MM / YY" className="pl-9" />
                        </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cvv"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CVV</FormLabel>
                     <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <FormControl>
                        <Input type="password" placeholder="123" {...field} className="pl-9" />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full text-lg" size="lg" disabled={isSubmitting}>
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
        { isAmountValid ? (
         <PayPalPaymentButton
            amount={String(amount)}
            email={email}
            onPaymentSuccess={onPaymentSuccess}
          />
        ) : (
          <Button
            variant="outline"
            className="w-full"
            size="lg"
            disabled
          >
            <Icons.paypal className="mr-2 h-6 w-6" />
            Enter valid amount
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
