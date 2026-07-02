"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { HealthRecordActionState } from "@/app/(dashboard)/customers/[id]/health-records/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { WidalTitreSelect } from "@/components/widal-titre-select";

type HealthRecordFormProps = {
  action: (
    state: HealthRecordActionState,
    formData: FormData,
  ) => Promise<HealthRecordActionState>;
};

const initialState: HealthRecordActionState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Saving..." : "Save encounter"}
    </Button>
  );
}

export function HealthRecordForm({ action }: HealthRecordFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const [malariaResult, setMalariaResult] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="border-b border-border pb-2 text-base font-medium text-foreground">
          Vitals
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="systolicBP" className="text-sm font-medium text-foreground">
              Systolic BP (mmHg)
            </label>
            <Input
              id="systolicBP"
              name="systolicBP"
              type="number"
              error={state.errors?.systolicBP?.[0]}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="diastolicBP" className="text-sm font-medium text-foreground">
              Diastolic BP (mmHg)
            </label>
            <Input
              id="diastolicBP"
              name="diastolicBP"
              type="number"
              error={state.errors?.diastolicBP?.[0]}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="fbs" className="text-sm font-medium text-foreground">
              Fasting blood sugar (mmol/L)
            </label>
            <Input id="fbs" name="fbs" type="number" step="0.1" error={state.errors?.fbs?.[0]} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="rbs" className="text-sm font-medium text-foreground">
              Random blood sugar (mmol/L)
            </label>
            <Input id="rbs" name="rbs" type="number" step="0.1" error={state.errors?.rbs?.[0]} />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="border-b border-border pb-2 text-base font-medium text-foreground">
          Complete blood count (optional)
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="hemoglobin" className="text-sm font-medium text-foreground">
              Hemoglobin (g/dL)
            </label>
            <Input
              id="hemoglobin"
              name="hemoglobin"
              type="number"
              step="0.1"
              error={state.errors?.hemoglobin?.[0]}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="wbc" className="text-sm font-medium text-foreground">
              White cell count (/µL)
            </label>
            <Input id="wbc" name="wbc" type="number" step="0.1" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="platelets" className="text-sm font-medium text-foreground">
              Platelets (/µL)
            </label>
            <Input id="platelets" name="platelets" type="number" step="0.1" />
          </div>
        </div>
        <p className="text-xs text-text-muted">
          Leave all three blank to skip, or fill in all three to record a CBC panel.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="border-b border-border pb-2 text-base font-medium text-foreground">
          Malaria rapid test (optional)
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="malariaResult" className="text-sm font-medium text-foreground">
              Result
            </label>
            <Select
              id="malariaResult"
              name="malariaResult"
              value={malariaResult}
              onChange={(e) => setMalariaResult(e.target.value)}
            >
              <option value="">Not tested</option>
              <option value="POSITIVE">Positive</option>
              <option value="NEGATIVE">Negative</option>
              <option value="INDETERMINATE">Indeterminate</option>
            </Select>
          </div>
          {malariaResult === "POSITIVE" && (
            <div className="flex flex-col gap-1">
              <label htmlFor="parasiteDensity" className="text-sm font-medium text-foreground">
                Parasite density (/µL)
              </label>
              <Input id="parasiteDensity" name="parasiteDensity" type="number" step="1" />
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="border-b border-border pb-2 text-base font-medium text-foreground">
          Widal test (optional)
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="widalTyphiO" className="text-sm font-medium text-foreground">
              S. Typhi O
            </label>
            <WidalTitreSelect id="widalTyphiO" name="widalTyphiO" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="widalTyphiH" className="text-sm font-medium text-foreground">
              S. Typhi H
            </label>
            <WidalTitreSelect id="widalTyphiH" name="widalTyphiH" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="widalParatyphiAH" className="text-sm font-medium text-foreground">
              S. Paratyphi A H
            </label>
            <WidalTitreSelect id="widalParatyphiAH" name="widalParatyphiAH" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="widalParatyphiBH" className="text-sm font-medium text-foreground">
              S. Paratyphi B H
            </label>
            <WidalTitreSelect id="widalParatyphiBH" name="widalParatyphiBH" />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-1">
        <label htmlFor="notes" className="text-sm font-medium text-foreground">
          Clinical notes (optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors duration-150 focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
      </section>

      {state.status === "error" && state.message && (
        <p className="text-sm text-danger">{state.message}</p>
      )}

      <SubmitButton />
    </form>
  );
}
