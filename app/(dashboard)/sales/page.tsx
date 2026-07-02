import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { getSkipTake, parsePageParam } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireUser();
  const page = parsePageParam((await searchParams).page);

  const [purchases, total] = await Promise.all([
    prisma.purchase.findMany({
      orderBy: { purchaseDate: "desc" },
      ...getSkipTake(page),
      include: {
        customer: { select: { id: true, fullName: true, customerNumber: true } },
        soldBy: { select: { name: true } },
        items: { select: { medicineNameSnapshot: true, quantity: true } },
      },
    }),
    prisma.purchase.count(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <LinkButton href="/sales/new">
          <ShoppingCart className="h-4 w-4" />
          New sale
        </LinkButton>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>Date</Th>
            <Th>Customer</Th>
            <Th>Items</Th>
            <Th numeric>Total</Th>
            <Th>Sold by</Th>
          </Tr>
        </Thead>
        <Tbody zebra>
          {purchases.map((p) => (
            <Tr key={p.id}>
              <Td>{p.purchaseDate.toLocaleString()}</Td>
              <Td>
                <Link href={`/customers/${p.customer.id}`} className="text-primary hover:underline">
                  #{p.customer.customerNumber} — {p.customer.fullName}
                </Link>
              </Td>
              <Td className="text-text-muted">
                {p.items.map((i) => `${i.medicineNameSnapshot} ×${i.quantity}`).join(", ")}
              </Td>
              <Td numeric className="font-medium text-foreground">
                {formatCurrency(p.totalValue)}
              </Td>
              <Td>{p.soldBy.name}</Td>
            </Tr>
          ))}
          {purchases.length === 0 && (
            <Tr>
              <Td colSpan={5} className="p-0">
                <EmptyState
                  icon={<ShoppingCart className="h-5 w-5" />}
                  title="No sales recorded yet"
                  description="Record your first sale to start tracking revenue and purchase history."
                  action={{ label: "Record a sale", href: "/sales/new" }}
                />
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/sales" />
    </div>
  );
}
