import { z } from "zod";
import { Gender } from "@/lib/generated/prisma/enums";

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  mobileNumber: z
    .string()
    .trim()
    .min(7, "Enter a valid mobile number")
    .max(20, "Enter a valid mobile number"),
  dob: z.string().trim().optional().or(z.literal("")),
  gender: z.enum(Gender),
});

export type CustomerInput = z.infer<typeof customerSchema>;
