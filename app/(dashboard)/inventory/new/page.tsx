import { createMedicine } from "@/app/(dashboard)/inventory/actions";
import { MedicineForm } from "@/components/medicine-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { requireUser } from "@/lib/session";

export default async function NewMedicinePage() {
  await requireUser();

  return (
    <SlideOverPage title="New medicine">
      <MedicineForm action={createMedicine} submitLabel="Add medicine" />
    </SlideOverPage>
  );
}
