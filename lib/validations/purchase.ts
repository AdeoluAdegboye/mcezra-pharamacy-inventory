import { z } from "zod";

export const purchaseSchema = z.object({
  customerId: z.string().min(1, "Select a customer"),
  items: z
    .array(
      z.object({
        medicineId: z.string().min(1, "Select a medicine"),
        quantity: z.number().int().positive("Quantity must be at least 1"),
      }),
    )
    .min(1, "Add at least one item"),
});

export type PurchaseInput = z.infer<typeof purchaseSchema>;
