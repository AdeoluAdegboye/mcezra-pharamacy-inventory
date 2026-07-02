import { Badge } from "@/components/ui/badge";

export function BPAlertBadge({
  systolic,
  diastolic,
}: {
  systolic?: number | null;
  diastolic?: number | null;
}) {
  if (systolic == null || diastolic == null) return <span className="text-text-subtle">—</span>;

  const isHigh = systolic > 140 || diastolic > 90;

  return (
    <span className="inline-flex items-center gap-2">
      <span className={isHigh ? "font-semibold text-danger" : "text-foreground"}>
        {systolic}/{diastolic}
      </span>
      <Badge variant={isHigh ? "danger" : "success"}>{isHigh ? "High" : "Normal"}</Badge>
    </span>
  );
}
