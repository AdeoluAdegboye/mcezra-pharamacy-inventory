import { z } from "zod";
import { MalariaResult, WidalTitre } from "@/lib/generated/prisma/enums";

function emptyToUndefined(value: unknown) {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
}

const optionalPositiveInt = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional(),
);

const optionalNonNegativeDecimal = z.preprocess(
  emptyToUndefined,
  z.coerce.number().nonnegative().optional(),
);

const optionalEnum = <T extends Record<string, string>>(e: T) =>
  z.preprocess(emptyToUndefined, z.enum(e).optional());

export const healthRecordSchema = z
  .object({
    systolicBP: optionalPositiveInt,
    diastolicBP: optionalPositiveInt,
    fbs: optionalNonNegativeDecimal,
    rbs: optionalNonNegativeDecimal,
    notes: z.string().trim().optional().or(z.literal("")),

    hemoglobin: optionalNonNegativeDecimal,
    wbc: optionalNonNegativeDecimal,
    platelets: optionalNonNegativeDecimal,

    malariaResult: optionalEnum(MalariaResult),
    parasiteDensity: optionalNonNegativeDecimal,

    widalTyphiO: optionalEnum(WidalTitre),
    widalTyphiH: optionalEnum(WidalTitre),
    widalParatyphiAH: optionalEnum(WidalTitre),
    widalParatyphiBH: optionalEnum(WidalTitre),
  })
  .superRefine((data, ctx) => {
    const cbcFields = [data.hemoglobin, data.wbc, data.platelets];
    const cbcProvided = cbcFields.some((v) => v !== undefined);
    const cbcComplete = cbcFields.every((v) => v !== undefined);
    if (cbcProvided && !cbcComplete) {
      ctx.addIssue({
        code: "custom",
        message: "Hemoglobin, WBC, and platelets must all be provided together for a CBC panel.",
        path: ["hemoglobin"],
      });
    }
  });

export type HealthRecordInput = z.infer<typeof healthRecordSchema>;
