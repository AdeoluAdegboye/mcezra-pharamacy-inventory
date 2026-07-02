"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { MedicineActionState } from "@/app/(dashboard)/inventory/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type MedicineFormProps = {
  action: (state: MedicineActionState, formData: FormData) => Promise<MedicineActionState>;
  defaultValues?: {
    name: string;
    genericName: string;
    strength: string;
    form: string;
    unitPrice: string;
    stockQuantity: string;
    reorderLevel: string;
    sku: string;
  };
  submitLabel: string;
};

const initialState: MedicineActionState = { status: "idle" };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Saving..." : label}
    </Button>
  );
}

export function MedicineForm({ action, defaultValues, submitLabel }: MedicineFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Name
        </label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultValues?.name}
          error={state.errors?.name?.[0]}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="genericName" className="text-sm font-medium text-foreground">
            Generic name
          </label>
          <Input id="genericName" name="genericName" defaultValue={defaultValues?.genericName} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="strength" className="text-sm font-medium text-foreground">
            Strength
          </label>
          <Input
            id="strength"
            name="strength"
            placeholder="e.g. 500mg"
            defaultValue={defaultValues?.strength}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="form" className="text-sm font-medium text-foreground">
            Form
          </label>
          <Input
            id="form"
            name="form"
            placeholder="e.g. tablet"
            defaultValue={defaultValues?.form}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="sku" className="text-sm font-medium text-foreground">
            SKU (optional)
          </label>
          <Input id="sku" name="sku" defaultValue={defaultValues?.sku} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="unitPrice" className="text-sm font-medium text-foreground">
            Unit price
          </label>
          <Input
            id="unitPrice"
            name="unitPrice"
            type="number"
            step="0.01"
            min="0"
            defaultValue={defaultValues?.unitPrice}
            error={state.errors?.unitPrice?.[0]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="stockQuantity" className="text-sm font-medium text-foreground">
            Stock qty
          </label>
          <Input
            id="stockQuantity"
            name="stockQuantity"
            type="number"
            min="0"
            defaultValue={defaultValues?.stockQuantity}
            error={state.errors?.stockQuantity?.[0]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="reorderLevel" className="text-sm font-medium text-foreground">
            Reorder at
          </label>
          <Input
            id="reorderLevel"
            name="reorderLevel"
            type="number"
            min="0"
            defaultValue={defaultValues?.reorderLevel}
            error={state.errors?.reorderLevel?.[0]}
          />
        </div>
      </div>

      {state.status === "error" && state.message && (
        <p className="text-sm text-danger">{state.message}</p>
      )}

      <SubmitButton label={submitLabel} />
    </form>
  );
}
