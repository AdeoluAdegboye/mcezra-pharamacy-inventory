"use server";

import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { purchaseSchema } from "@/lib/validations/purchase";

export type CreatePurchaseResult =
  | { status: "error"; message: string }
  | { status: "success"; purchaseId: string };

export async function createPurchase(input: unknown): Promise<CreatePurchaseResult> {
  const user = await requireUser();
  const parsed = purchaseSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { customerId, items } = parsed.data;

  try {
    const purchaseId = await prisma.$transaction(async (tx) => {
      const medicineIds = items.map((i) => i.medicineId);
      const medicines = await tx.medicine.findMany({ where: { id: { in: medicineIds } } });
      const medicineById = new Map(medicines.map((m) => [m.id, m]));

      let totalValue = new Prisma.Decimal(0);
      const lineData: {
        medicineId: string;
        medicineNameSnapshot: string;
        quantity: number;
        unitPriceSnapshot: Prisma.Decimal;
        totalPrice: Prisma.Decimal;
      }[] = [];

      for (const item of items) {
        const medicine = medicineById.get(item.medicineId);
        if (!medicine || !medicine.isActive) {
          throw new Error(`Medicine not found or discontinued.`);
        }
        if (medicine.stockQuantity < item.quantity) {
          throw new Error(
            `Not enough stock for ${medicine.name} (have ${medicine.stockQuantity}, need ${item.quantity}).`,
          );
        }

        const lineTotal = medicine.unitPrice.mul(item.quantity);
        totalValue = totalValue.add(lineTotal);

        lineData.push({
          medicineId: medicine.id,
          medicineNameSnapshot: medicine.name,
          quantity: item.quantity,
          unitPriceSnapshot: medicine.unitPrice,
          totalPrice: lineTotal,
        });
      }

      const purchase = await tx.purchase.create({
        data: {
          customerId,
          soldById: user.id,
          totalValue,
          items: { create: lineData },
        },
      });

      for (const item of items) {
        await tx.medicine.update({
          where: { id: item.medicineId },
          data: { stockQuantity: { decrement: item.quantity } },
        });
      }

      return purchase.id;
    });

    return { status: "success", purchaseId };
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Could not record this sale.",
    };
  }
}
