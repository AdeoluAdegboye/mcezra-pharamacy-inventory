import { z } from "zod";
import { Role } from "@/lib/generated/prisma/enums";

export const createStaffSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.email("Enter a valid email address"),
  role: z.enum(Role),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
