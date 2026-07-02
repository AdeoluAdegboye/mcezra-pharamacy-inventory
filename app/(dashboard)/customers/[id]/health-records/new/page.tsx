import { notFound } from "next/navigation";
import { createHealthRecord } from "@/app/(dashboard)/customers/[id]/health-records/actions";
import { HealthRecordForm } from "@/components/health-record-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function NewHealthRecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser([Role.ADMIN, Role.PHARMACIST]);
  const { id } = await params;

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  return (
    <SlideOverPage title={`New encounter — ${customer.fullName}`}>
      <HealthRecordForm action={createHealthRecord.bind(null, customer.id)} />
    </SlideOverPage>
  );
}
