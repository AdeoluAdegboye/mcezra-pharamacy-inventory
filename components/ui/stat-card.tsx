import Link from "next/link";

type Tone = "success" | "warning" | "info" | "danger";

const toneClasses: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  info: "bg-info-soft text-info",
  danger: "bg-danger-soft text-danger",
};

type StatCardProps = {
  icon: React.ReactNode;
  tone: Tone;
  label: string;
  value: React.ReactNode;
  sublabel?: string;
  href?: string;
};

export function StatCard({ icon, tone, label, value, sublabel, href }: StatCardProps) {
  const content = (
    <>
      <div className={`flex h-11 w-11 items-center justify-center rounded-full ${toneClasses[tone]}`}>
        {icon}
      </div>
      <div className="mt-4">
        <p className="text-sm text-text-muted">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
        {sublabel && <p className="mt-0.5 text-xs text-text-subtle">{sublabel}</p>}
      </div>
    </>
  );

  const className =
    "rounded-card border border-border bg-surface p-5 shadow-card transition-colors duration-150";

  if (href) {
    return (
      <Link href={href} className={`${className} block hover:border-primary/40`}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
