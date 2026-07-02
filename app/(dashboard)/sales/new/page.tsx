import { SalesForm } from "@/components/sales-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function NewSalePage() {
  await requireUser();

  const [customers, medicines] = await Promise.all([
    prisma.customer.findMany({
      select: { id: true, fullName: true, customerNumber: true },
      orderBy: { fullName: "asc" },
    }),
    prisma.medicine.findMany({
      where: { isActive: true },
      select: { id: true, name: true, unitPrice: true, stockQuantity: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <SlideOverPage title="New sale">
      <SalesForm
        customers={customers}
        medicines={medicines.map((m) => ({ ...m, unitPrice: m.unitPrice.toString() }))}
      />
    </SlideOverPage>
  );
}
