"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { medicineSchema } from "@/lib/validations/medicine";

export type MedicineActionState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[]>;
};

function parseMedicineForm(formData: FormData) {
  return medicineSchema.safeParse({
    name: formData.get("name"),
    genericName: formData.get("genericName"),
    strength: formData.get("strength"),
    form: formData.get("form"),
    unitPrice: formData.get("unitPrice"),
    stockQuantity: formData.get("stockQuantity"),
    reorderLevel: formData.get("reorderLevel"),
    sku: formData.get("sku"),
  });
}

export async function createMedicine(
  _prevState: MedicineActionState,
  formData: FormData,
): Promise<MedicineActionState> {
  await requireUser();
  const parsed = parseMedicineForm(formData);

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const { name, genericName, strength, form, unitPrice, stockQuantity, reorderLevel, sku } =
    parsed.data;

  const medicine = await prisma.medicine.create({
    data: {
      name,
      genericName: genericName || null,
      strength: strength || null,
      form: form || null,
      unitPrice,
      stockQuantity,
      reorderLevel,
      sku: sku || null,
    },
  });

  redirect(`/inventory/${medicine.id}/edit?toast=medicine-created`);
}

export async function updateMedicine(
  medicineId: string,
  _prevState: MedicineActionState,
  formData: FormData,
): Promise<MedicineActionState> {
  await requireUser();
  const parsed = parseMedicineForm(formData);

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const { name, genericName, strength, form, unitPrice, stockQuantity, reorderLevel, sku } =
    parsed.data;

  await prisma.medicine.update({
    where: { id: medicineId },
    data: {
      name,
      genericName: genericName || null,
      strength: strength || null,
      form: form || null,
      unitPrice,
      stockQuantity,
      reorderLevel,
      sku: sku || null,
    },
  });

  redirect("/inventory?toast=medicine-updated");
}

export async function setMedicineActive(medicineId: string, isActive: boolean) {
  await requireUser();
  await prisma.medicine.update({ where: { id: medicineId }, data: { isActive } });
  revalidatePath("/inventory");
}
