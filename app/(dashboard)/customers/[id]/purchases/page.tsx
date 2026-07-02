import { ArrowLeft, Receipt } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function CustomerPurchasesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  const purchases = await prisma.purchase.findMany({
    where: { customerId: id },
    orderBy: { purchaseDate: "desc" },
    include: { items: true },
  });

  const lifetimeSpend = purchases.reduce((sum, p) => sum + Number(p.totalValue), 0);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link
          href={`/customers/${id}`}
          className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to profile
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          {customer.fullName} — Purchase history
        </h1>
        <p className="text-sm text-text-muted">
          {purchases.length} purchase{purchases.length === 1 ? "" : "s"} · Lifetime spend{" "}
          {formatCurrency(lifetimeSpend)}
        </p>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>Date</Th>
            <Th>Items</Th>
            <Th numeric>Total</Th>
          </Tr>
        </Thead>
        <Tbody zebra>
          {purchases.map((p) => (
            <Tr key={p.id}>
              <Td>{p.purchaseDate.toLocaleString()}</Td>
              <Td className="text-text-muted">
                {p.items.map((i) => `${i.medicineNameSnapshot} ×${i.quantity}`).join(", ")}
              </Td>
              <Td numeric className="font-medium text-foreground">
                {formatCurrency(p.totalValue)}
              </Td>
            </Tr>
          ))}
          {purchases.length === 0 && (
            <Tr>
              <Td colSpan={3} className="p-0">
                <EmptyState
                  icon={<Receipt className="h-5 w-5" />}
                  title="No purchases recorded yet"
                />
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}
