import { DollarSign, HeartPulse, Package, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { Role } from "@/lib/generated/prisma/enums";
import { formatCurrency } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function DashboardPage() {
  const user = await requireUser();
  const canSeeClinical = user.role === Role.ADMIN || user.role === Role.PHARMACIST;

  const [todaysSales, lowStockCount, recentCustomers, recentBPAlerts] = await Promise.all([
    prisma.purchase.aggregate({
      where: { purchaseDate: { gte: startOfToday() } },
      _sum: { totalValue: true },
      _count: true,
    }),
    prisma.medicine.count({
      where: { isActive: true, stockQuantity: { lte: prisma.medicine.fields.reorderLevel } },
    }),
    prisma.customer.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    canSeeClinical
      ? prisma.healthRecord.findMany({
          where: { bpAlert: true },
          orderBy: { recordedAt: "desc" },
          take: 5,
          include: { customer: { select: { id: true, fullName: true, customerNumber: true } } },
        })
      : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Welcome, {user.name}</h1>
        <p className="mt-1 text-sm text-text-muted">
          Signed in as {user.email} ({user.role})
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<DollarSign className="h-5 w-5" />}
          tone="success"
          label="Today's sales"
          value={formatCurrency(todaysSales._sum.totalValue ?? 0)}
          sublabel={`${todaysSales._count} transaction(s)`}
        />
        <StatCard
          icon={<Package className="h-5 w-5" />}
          tone={lowStockCount > 0 ? "warning" : "info"}
          label="Low stock items"
          value={lowStockCount}
          href="/inventory"
        />
        <StatCard
          icon={<Users className="h-5 w-5" />}
          tone="info"
          label="Recent registrations"
          value={recentCustomers.length}
          href="/customers"
        />
      </div>

      {canSeeClinical && (
        <Card>
          <CardHeader title="Recent high blood pressure alerts" />
          <div className="divide-y divide-border">
            {recentBPAlerts.length === 0 && (
              <EmptyState
                icon={<HeartPulse className="h-5 w-5" />}
                title="No recent alerts"
                description="Blood pressure readings above 140/90 will show up here."
              />
            )}
            {recentBPAlerts.map((r) => (
              <Link
                key={r.id}
                href={`/customers/${r.customer.id}/health-records/${r.id}`}
                className="flex items-center justify-between px-5 py-3 text-sm transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <span className="text-foreground">
                  #{r.customer.customerNumber} — {r.customer.fullName}
                </span>
                <span className="font-semibold text-danger">
                  {r.systolicBP}/{r.diastolicBP} mmHg
                </span>
              </Link>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="Recently registered customers" />
        <div className="divide-y divide-border">
          {recentCustomers.length === 0 && (
            <EmptyState
              icon={<UserPlus className="h-5 w-5" />}
              title="No customers yet"
              description="Register your first customer to start tracking purchases and health records."
              action={{ label: "Register a customer", href: "/customers/new" }}
            />
          )}
          {recentCustomers.map((c) => (
            <Link
              key={c.id}
              href={`/customers/${c.id}`}
              className="flex items-center justify-between px-5 py-3 text-sm transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-none focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <span className="text-foreground">
                #{c.customerNumber} — {c.fullName}
              </span>
              <span className="text-text-muted">{c.createdAt.toLocaleDateString()}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
