import { z } from "zod";

export const medicineSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  genericName: z.string().trim().optional().or(z.literal("")),
  strength: z.string().trim().optional().or(z.literal("")),
  form: z.string().trim().optional().or(z.literal("")),
  unitPrice: z.coerce.number().nonnegative("Must be 0 or more"),
  stockQuantity: z.coerce.number().int().nonnegative("Must be 0 or more"),
  reorderLevel: z.coerce.number().int().nonnegative("Must be 0 or more"),
  sku: z.string().trim().optional().or(z.literal("")),
});

export type MedicineInput = z.infer<typeof medicineSchema>;
