import { SelectHTMLAttributes } from "react";
import { Select } from "@/components/ui/select";

const WIDAL_TITRE_LABELS: Record<string, string> = {
  NEGATIVE: "Negative",
  T_1_20: "1:20",
  T_1_40: "1:40",
  T_1_80: "1:80",
  T_1_160: "1:160",
  T_1_320: "1:320",
  T_1_640: "1:640",
  GREATER_THAN_1_640: ">1:640",
};

export function WidalTitreSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Select {...props}>
      <option value="">Not tested</option>
      {Object.entries(WIDAL_TITRE_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </Select>
  );
}
