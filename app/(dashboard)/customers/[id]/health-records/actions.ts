"use server";

import { redirect } from "next/navigation";
import { encryptField } from "@/lib/crypto";
import { isHighBP } from "@/lib/bp";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { healthRecordSchema } from "@/lib/validations/health-record";

export type HealthRecordActionState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createHealthRecord(
  customerId: string,
  _prevState: HealthRecordActionState,
  formData: FormData,
): Promise<HealthRecordActionState> {
  const user = await requireUser([Role.ADMIN, Role.PHARMACIST]);

  const parsed = healthRecordSchema.safeParse({
    systolicBP: formData.get("systolicBP"),
    diastolicBP: formData.get("diastolicBP"),
    fbs: formData.get("fbs"),
    rbs: formData.get("rbs"),
    notes: formData.get("notes"),
    hemoglobin: formData.get("hemoglobin"),
    wbc: formData.get("wbc"),
    platelets: formData.get("platelets"),
    malariaResult: formData.get("malariaResult"),
    parasiteDensity: formData.get("parasiteDensity"),
    widalTyphiO: formData.get("widalTyphiO"),
    widalTyphiH: formData.get("widalTyphiH"),
    widalParatyphiAH: formData.get("widalParatyphiAH"),
    widalParatyphiBH: formData.get("widalParatyphiBH"),
  });

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  const bpAlert =
    data.systolicBP !== undefined && data.diastolicBP !== undefined
      ? isHighBP(data.systolicBP, data.diastolicBP)
      : false;

  const hasCBC = data.hemoglobin !== undefined;
  const hasMalaria = data.malariaResult !== undefined;
  const hasWidal =
    data.widalTyphiO !== undefined ||
    data.widalTyphiH !== undefined ||
    data.widalParatyphiAH !== undefined ||
    data.widalParatyphiBH !== undefined;

  const record = await prisma.healthRecord.create({
    data: {
      customerId,
      recordedById: user.id,
      systolicBP: data.systolicBP,
      diastolicBP: data.diastolicBP,
      bpAlert,
      fbs: data.fbs,
      rbs: data.rbs,
      notesEnc: data.notes ? encryptField(data.notes) : null,
      cbcResult: hasCBC
        ? {
            create: {
              hemoglobinEnc: encryptField(String(data.hemoglobin)),
              wbcEnc: encryptField(String(data.wbc)),
              plateletsEnc: encryptField(String(data.platelets)),
            },
          }
        : undefined,
      malariaTest: hasMalaria
        ? {
            create: {
              result: data.malariaResult!,
              parasiteDensityEnc:
                data.malariaResult === "POSITIVE" && data.parasiteDensity !== undefined
                  ? encryptField(String(data.parasiteDensity))
                  : null,
            },
          }
        : undefined,
      widalTest: hasWidal
        ? {
            create: {
              typhiO: data.widalTyphiO,
              typhiH: data.widalTyphiH,
              paratyphiAH: data.widalParatyphiAH,
              paratyphiBH: data.widalParatyphiBH,
            },
          }
        : undefined,
    },
  });

  redirect(`/customers/${customerId}/health-records/${record.id}?toast=health-record-created`);
}
