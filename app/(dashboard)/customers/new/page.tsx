import { createCustomer } from "@/app/(dashboard)/customers/actions";
import { CustomerForm } from "@/components/customer-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { requireUser } from "@/lib/session";

export default async function NewCustomerPage() {
  await requireUser();

  return (
    <SlideOverPage title="New customer">
      <CustomerForm action={createCustomer} submitLabel="Create customer" />
    </SlideOverPage>
  );
}
