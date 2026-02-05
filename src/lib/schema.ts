import { z } from "zod";

const futureDateValidator = (expiryDate: string) => {
  const [monthStr, yearStr] = expiryDate.split('/');
  if (!monthStr || !yearStr) return false;
  
  const month = parseInt(monthStr, 10);
  const year = parseInt(`20${yearStr}`, 10);
  
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // getMonth() is 0-indexed
  
  // The card is valid until the end of the expiration month.
  const expiry = new Date(year, month, 1);
  const current = new Date(currentYear, currentMonth, 1);

  return expiry >= current;
};


export const paymentSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  amount: z.coerce.number().min(0.5, { message: "Amount must be at least $0.50." }).max(99999.99, { message: "Amount cannot exceed $99,999.99" }),
  cardNumber: z.string()
    .min(13, { message: "Card number is too short." })
    .max(19, { message: "Card number is too long." })
    .regex(/^[\d\s]+$/, { message: "Card number can only contain digits and spaces."})
    .transform(val => val.replace(/\s/g, '')),
  expiryDate: z.string()
    .regex(/^(0[1-9]|1[0-2])\s?\/\s?([0-9]{2})$/, { message: "Use MM/YY format." })
    .refine(futureDateValidator, { message: "Card has expired." }),
  cvv: z.string()
    .min(3, { message: "CVV must be 3 or 4 digits." })
    .max(4, { message: "CVV must be 3 or 4 digits." })
    .regex(/^\d{3,4}$/, { message: "Invalid CVV." }),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;
