import { z } from "zod";

export const paymentSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  amount: z.coerce.number().min(0.5, { message: "Amount must be at least $0.50." }).max(99999.99, { message: "Amount cannot exceed $99,999.99" }),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;
