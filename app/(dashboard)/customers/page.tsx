import { Search, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { getSkipTake, parsePageParam } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireUser();
  const { q, page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);

  const where = q
    ? {
        OR: [
          { fullName: { contains: q, mode: "insensitive" as const } },
          { mobileNumber: { contains: q } },
        ],
      }
    : undefined;

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...getSkipTake(page),
    }),
    prisma.customer.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <form className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-subtle" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search by name or mobile number"
              className="h-10 w-72 rounded-md border border-border bg-surface pr-3 pl-9 text-sm text-foreground outline-none transition-colors duration-150 placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Search
          </button>
        </form>
        <LinkButton href="/customers/new">
          <UserPlus className="h-4 w-4" />
          New customer
        </LinkButton>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>#</Th>
            <Th>Name</Th>
            <Th>Mobile</Th>
            <Th>Gender</Th>
            <Th>Registered</Th>
          </Tr>
        </Thead>
        <Tbody zebra>
          {customers.map((c) => (
            <Tr key={c.id}>
              <Td>
                <Link href={`/customers/${c.id}`} className="block text-text-muted">
                  {c.customerNumber}
                </Link>
              </Td>
              <Td>
                <Link href={`/customers/${c.id}`} className="font-medium text-foreground">
                  {c.fullName}
                </Link>
              </Td>
              <Td>{c.mobileNumber}</Td>
              <Td>{c.gender}</Td>
              <Td>{c.createdAt.toLocaleDateString()}</Td>
            </Tr>
          ))}
          {customers.length === 0 && (
            <Tr>
              <Td colSpan={5} className="p-0">
                <EmptyState
                  icon={<Users className="h-5 w-5" />}
                  title={q ? "No customers match your search" : "No customers found"}
                  description={
                    q ? "Try a different name or mobile number." : "Register your first customer to get started."
                  }
                  action={q ? undefined : { label: "Register a customer", href: "/customers/new" }}
                />
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath="/customers" searchParams={{ q }} />
    </div>
  );
}
