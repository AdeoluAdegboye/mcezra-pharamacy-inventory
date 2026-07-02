import { Badge } from "@/components/ui/badge";
import { MalariaResult } from "@/lib/generated/prisma/enums";

const VARIANTS: Record<MalariaResult, "danger" | "success" | "warning"> = {
  POSITIVE: "danger",
  NEGATIVE: "success",
  INDETERMINATE: "warning",
};

const LABELS: Record<MalariaResult, string> = {
  POSITIVE: "Positive",
  NEGATIVE: "Negative",
  INDETERMINATE: "Indeterminate",
};

export function MalariaResultBadge({ result }: { result: MalariaResult }) {
  return <Badge variant={VARIANTS[result]}>{LABELS[result]}</Badge>;
}
