"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { createPurchase } from "@/app/(dashboard)/sales/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/lib/toast";
import { PurchaseInput, purchaseSchema } from "@/lib/validations/purchase";

type CustomerOption = { id: string; fullName: string; customerNumber: number };
type MedicineOption = { id: string; name: string; unitPrice: string; stockQuantity: number };

export function SalesForm({
  customers,
  medicines,
}: {
  customers: CustomerOption[];
  medicines: MedicineOption[];
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const medicineById = new Map(medicines.map((m) => [m.id, m]));

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PurchaseInput>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: { customerId: "", items: [{ medicineId: "", quantity: 1 }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchedItems = watch("items");

  const total = watchedItems.reduce((sum, item) => {
    const medicine = medicineById.get(item.medicineId);
    if (!medicine || !item.quantity) return sum;
    return sum + Number(medicine.unitPrice) * item.quantity;
  }, 0);

  async function onSubmit(values: PurchaseInput) {
    setServerError(null);
    const result = await createPurchase(values);
    if (result.status === "error") {
      setServerError(result.message);
      return;
    }
    toast.success("Sale recorded");
    router.push(`/customers/${values.customerId}/purchases`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="customerId" className="text-sm font-medium text-foreground">
          Customer
        </label>
        <Select id="customerId" {...register("customerId")} error={errors.customerId?.message}>
          <option value="">Select a customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.customerNumber} — {c.fullName}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">Items</p>
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-2">
            <Select
              {...register(`items.${index}.medicineId` as const)}
              error={errors.items?.[index]?.medicineId?.message}
              className="flex-1"
            >
              <option value="">Select a medicine</option>
              {medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {formatCurrency(m.unitPrice)} ({m.stockQuantity} in stock)
                </option>
              ))}
            </Select>
            <Input
              type="number"
              min="1"
              className="w-24"
              error={errors.items?.[index]?.quantity?.message}
              {...register(`items.${index}.quantity` as const, { valueAsNumber: true })}
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => remove(index)}
              disabled={fields.length === 1}
              aria-label="Remove item"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() => append({ medicineId: "", quantity: 1 })}
          className="w-fit gap-2"
        >
          <Plus className="h-4 w-4" />
          Add item
        </Button>
      </div>

      <div className="flex items-center justify-between rounded-card border border-border bg-surface-muted p-4">
        <span className="text-sm text-text-muted">Total</span>
        <span className="text-xl font-semibold text-foreground">{formatCurrency(total)}</span>
      </div>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Recording sale..." : "Record sale"}
      </Button>
    </form>
  );
}
