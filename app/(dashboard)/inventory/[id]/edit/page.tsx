import { notFound } from "next/navigation";
import { setMedicineActive, updateMedicine } from "@/app/(dashboard)/inventory/actions";
import { Button } from "@/components/ui/button";
import { MedicineForm } from "@/components/medicine-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function EditMedicinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const medicine = await prisma.medicine.findUnique({ where: { id } });
  if (!medicine) notFound();

  return (
    <SlideOverPage title={`Edit ${medicine.name}`}>
      <div className="flex flex-col gap-6">
        <form action={setMedicineActive.bind(null, medicine.id, !medicine.isActive)}>
          <Button
            type="submit"
            variant={medicine.isActive ? "danger" : "secondary"}
            className="w-full"
          >
            {medicine.isActive ? "Discontinue this medicine" : "Reactivate this medicine"}
          </Button>
        </form>
        <MedicineForm
          action={updateMedicine.bind(null, medicine.id)}
          defaultValues={{
            name: medicine.name,
            genericName: medicine.genericName ?? "",
            strength: medicine.strength ?? "",
            form: medicine.form ?? "",
            unitPrice: medicine.unitPrice.toString(),
            stockQuantity: medicine.stockQuantity.toString(),
            reorderLevel: medicine.reorderLevel.toString(),
            sku: medicine.sku ?? "",
          }}
          submitLabel="Save changes"
        />
      </div>
    </SlideOverPage>
  );
}
