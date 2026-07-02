import { Package, PackagePlus } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { getSkipTake, parsePageParam } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireUser();
  const page = parsePageParam((await searchParams).page);

  const [medicines, total] = await Promise.all([
    prisma.medicine.findMany({ orderBy: { name: "asc" }, ...getSkipTake(page) }),
    prisma.medicine.count(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <LinkButton href="/inventory/new">
          <PackagePlus className="h-4 w-4" />
          New medicine
        </LinkButton>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>Strength / Form</Th>
            <Th numeric>Unit price</Th>
            <Th numeric>Stock</Th>
            <Th>Status</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody zebra>
          {medicines.map((m) => {
            const lowStock = m.stockQuantity <= m.reorderLevel;
            return (
              <Tr key={m.id} className={!m.isActive ? "opacity-50" : ""}>
                <Td className="font-medium text-foreground">
                  {m.name}
                  {m.genericName && (
                    <span className="ml-1 font-normal text-text-muted">({m.genericName})</span>
                  )}
                </Td>
                <Td>{[m.strength, m.form].filter(Boolean).join(" · ") || "—"}</Td>
                <Td numeric>{formatCurrency(m.unitPrice)}</Td>
                <Td numeric>
                  <span className="inline-flex items-center gap-2">
                    <span className={lowStock ? "font-medium text-warning" : ""}>
                      {m.stockQuantity}
                    </span>
                    {lowStock && <Badge variant="warning">Low stock</Badge>}
                  </span>
                </Td>
                <Td>
                  <Badge variant={m.isActive ? "success" : "neutral"}>
                    {m.isActive ? "Active" : "Discontinued"}
                  </Badge>
                </Td>
                <Td>
                  <Link href={`/inventory/${m.id}/edit`} className="text-primary hover:underline">
                    Edit
                  </Link>
                </Td>
              </Tr>
            );
          })}
          {medicines.length === 0 && (
            <Tr>
              <Td colSpan={6} className="p-0">
                <EmptyState
                  icon={<Package className="h-5 w-5" />}
                  title="No medicines yet"
                  description="Add your first medicine to start tracking inventory and recording sales."
                  action={{ label: "Add a medicine", href: "/inventory/new" }}
                />
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/inventory" />
    </div>
  );
}
