import { ArrowLeft, HeartPulse, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BPAlertBadge } from "@/components/bp-alert-badge";
import { MalariaResultBadge } from "@/components/malaria-result-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { Role } from "@/lib/generated/prisma/enums";
import { getSkipTake, parsePageParam } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function HealthRecordsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  await requireUser([Role.ADMIN, Role.PHARMACIST]);
  const { id } = await params;
  const page = parsePageParam((await searchParams).page);

  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) notFound();

  const [records, total] = await Promise.all([
    prisma.healthRecord.findMany({
      where: { customerId: id },
      orderBy: { recordedAt: "desc" },
      include: { malariaTest: true, cbcResult: true, widalTest: true, recordedBy: true },
      ...getSkipTake(page),
    }),
    prisma.healthRecord.count({ where: { customerId: id } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={`/customers/${id}`}
            className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to profile
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-foreground">
            {customer.fullName} — Health records
          </h1>
        </div>
        <LinkButton href={`/customers/${id}/health-records/new`}>
          <Plus className="h-4 w-4" />
          New encounter
        </LinkButton>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>Date</Th>
            <Th>BP</Th>
            <Th>FBS / RBS</Th>
            <Th>CBC</Th>
            <Th>Malaria</Th>
            <Th>Widal</Th>
            <Th>Recorded by</Th>
          </Tr>
        </Thead>
        <Tbody zebra>
          {records.map((r) => (
            <Tr key={r.id}>
              <Td>
                <Link
                  href={`/customers/${id}/health-records/${r.id}`}
                  className="text-primary hover:underline"
                >
                  {r.recordedAt.toLocaleString()}
                </Link>
              </Td>
              <Td>
                <BPAlertBadge systolic={r.systolicBP} diastolic={r.diastolicBP} />
              </Td>
              <Td className="text-text-muted">
                {r.fbs ? `FBS ${r.fbs}` : ""} {r.rbs ? `RBS ${r.rbs}` : ""}
                {!r.fbs && !r.rbs && "—"}
              </Td>
              <Td className="text-text-muted">{r.cbcResult ? "Recorded" : "—"}</Td>
              <Td>
                {r.malariaTest ? (
                  <MalariaResultBadge result={r.malariaTest.result} />
                ) : (
                  <span className="text-text-muted">—</span>
                )}
              </Td>
              <Td className="text-text-muted">{r.widalTest ? "Recorded" : "—"}</Td>
              <Td>{r.recordedBy.name}</Td>
            </Tr>
          ))}
          {records.length === 0 && (
            <Tr>
              <Td colSpan={7} className="p-0">
                <EmptyState
                  icon={<HeartPulse className="h-5 w-5" />}
                  title="No encounters recorded yet"
                  action={{ label: "Record an encounter", href: `/customers/${id}/health-records/new` }}
                />
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <Pagination page={page} totalPages={totalPages} basePath={`/customers/${id}/health-records`} />
    </div>
  );
}
