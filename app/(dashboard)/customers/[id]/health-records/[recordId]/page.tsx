import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BPAlertBadge } from "@/components/bp-alert-badge";
import { MalariaResultBadge } from "@/components/malaria-result-badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { decryptField } from "@/lib/crypto";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const WIDAL_LABELS: Record<string, string> = {
  NEGATIVE: "Negative",
  T_1_20: "1:20",
  T_1_40: "1:40",
  T_1_80: "1:80",
  T_1_160: "1:160",
  T_1_320: "1:320",
  T_1_640: "1:640",
  GREATER_THAN_1_640: ">1:640",
};

export default async function HealthRecordDetailPage({
  params,
}: {
  params: Promise<{ id: string; recordId: string }>;
}) {
  await requireUser([Role.ADMIN, Role.PHARMACIST]);
  const { id, recordId } = await params;

  const record = await prisma.healthRecord.findUnique({
    where: { id: recordId },
    include: {
      customer: true,
      recordedBy: true,
      cbcResult: true,
      malariaTest: true,
      widalTest: true,
    },
  });

  if (!record || record.customerId !== id) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link
          href={`/customers/${id}/health-records`}
          className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to health records
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          {record.customer.fullName} — {record.recordedAt.toLocaleString()}
        </h1>
        <p className="text-sm text-text-muted">Recorded by {record.recordedBy.name}</p>
      </div>

      <Card className="max-w-md">
        <CardHeader title="Vitals" />
        <CardBody>
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-text-muted">Blood pressure</dt>
            <dd>
              <BPAlertBadge systolic={record.systolicBP} diastolic={record.diastolicBP} />
            </dd>
            <dt className="text-text-muted">Fasting blood sugar</dt>
            <dd className="text-foreground">{record.fbs ? `${record.fbs} mmol/L` : "—"}</dd>
            <dt className="text-text-muted">Random blood sugar</dt>
            <dd className="text-foreground">{record.rbs ? `${record.rbs} mmol/L` : "—"}</dd>
          </dl>
        </CardBody>
      </Card>

      {record.cbcResult && (
        <Card className="max-w-md">
          <CardHeader title="Complete blood count" />
          <CardBody>
            <dl className="grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-text-muted">Hemoglobin</dt>
              <dd className="text-foreground">{decryptField(record.cbcResult.hemoglobinEnc)} g/dL</dd>
              <dt className="text-text-muted">White cell count</dt>
              <dd className="text-foreground">{decryptField(record.cbcResult.wbcEnc)} /µL</dd>
              <dt className="text-text-muted">Platelets</dt>
              <dd className="text-foreground">{decryptField(record.cbcResult.plateletsEnc)} /µL</dd>
            </dl>
          </CardBody>
        </Card>
      )}

      {record.malariaTest && (
        <Card className="max-w-md">
          <CardHeader title="Malaria rapid test" />
          <CardBody>
            <dl className="grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-text-muted">Result</dt>
              <dd>
                <MalariaResultBadge result={record.malariaTest.result} />
              </dd>
              {record.malariaTest.parasiteDensityEnc && (
                <>
                  <dt className="text-text-muted">Parasite density</dt>
                  <dd className="text-foreground">
                    {decryptField(record.malariaTest.parasiteDensityEnc)} /µL
                  </dd>
                </>
              )}
            </dl>
          </CardBody>
        </Card>
      )}

      {record.widalTest && (
        <Card className="max-w-md">
          <CardHeader title="Widal test" />
          <CardBody>
            <dl className="grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-text-muted">S. Typhi O</dt>
              <dd className="text-foreground">
                {record.widalTest.typhiO ? WIDAL_LABELS[record.widalTest.typhiO] : "—"}
              </dd>
              <dt className="text-text-muted">S. Typhi H</dt>
              <dd className="text-foreground">
                {record.widalTest.typhiH ? WIDAL_LABELS[record.widalTest.typhiH] : "—"}
              </dd>
              <dt className="text-text-muted">S. Paratyphi A H</dt>
              <dd className="text-foreground">
                {record.widalTest.paratyphiAH ? WIDAL_LABELS[record.widalTest.paratyphiAH] : "—"}
              </dd>
              <dt className="text-text-muted">S. Paratyphi B H</dt>
              <dd className="text-foreground">
                {record.widalTest.paratyphiBH ? WIDAL_LABELS[record.widalTest.paratyphiBH] : "—"}
              </dd>
            </dl>
          </CardBody>
        </Card>
      )}

      {record.notesEnc && (
        <Card className="max-w-md">
          <CardHeader title="Notes" />
          <CardBody>
            <p className="text-sm whitespace-pre-wrap text-foreground">
              {decryptField(record.notesEnc)}
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
