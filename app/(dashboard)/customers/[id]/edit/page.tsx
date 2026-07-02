import { notFound } from "next/navigation";
import { updateCustomer } from "@/app/(dashboard)/customers/actions";
import { CustomerForm } from "@/components/customer-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  return (
    <SlideOverPage title={`Edit ${customer.fullName}`}>
      <CustomerForm
        action={updateCustomer.bind(null, customer.id)}
        defaultValues={{
          fullName: customer.fullName,
          mobileNumber: customer.mobileNumber,
          dob: customer.dob ? customer.dob.toISOString().slice(0, 10) : "",
          gender: customer.gender,
        }}
        submitLabel="Save changes"
      />
    </SlideOverPage>
  );
}
