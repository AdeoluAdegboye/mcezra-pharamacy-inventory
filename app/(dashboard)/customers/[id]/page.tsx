import { HeartPulse, Pencil, Receipt } from "lucide-react";
import { notFound } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{customer.fullName}</h1>
          <p className="text-sm text-text-muted">Customer #{customer.customerNumber}</p>
        </div>
        <div className="flex gap-2">
          <LinkButton href={`/customers/${customer.id}/purchases`} variant="secondary">
            <Receipt className="h-4 w-4" />
            Purchase history
          </LinkButton>
          {(user.role === Role.ADMIN || user.role === Role.PHARMACIST) && (
            <LinkButton href={`/customers/${customer.id}/health-records`} variant="secondary">
              <HeartPulse className="h-4 w-4" />
              Health records
            </LinkButton>
          )}
          <LinkButton href={`/customers/${customer.id}/edit`} variant="secondary">
            <Pencil className="h-4 w-4" />
            Edit
          </LinkButton>
        </div>
      </div>

      <Card className="max-w-md">
        <CardBody>
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-text-muted">Mobile</dt>
            <dd className="text-foreground">{customer.mobileNumber}</dd>
            <dt className="text-text-muted">Date of birth</dt>
            <dd className="text-foreground">
              {customer.dob ? customer.dob.toLocaleDateString() : "—"}
            </dd>
            <dt className="text-text-muted">Gender</dt>
            <dd className="text-foreground">{customer.gender}</dd>
            <dt className="text-text-muted">Registered</dt>
            <dd className="text-foreground">{customer.createdAt.toLocaleDateString()}</dd>
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}
