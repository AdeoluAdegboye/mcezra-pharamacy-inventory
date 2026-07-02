"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CustomerActionState } from "@/app/(dashboard)/customers/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type CustomerFormProps = {
  action: (state: CustomerActionState, formData: FormData) => Promise<CustomerActionState>;
  defaultValues?: {
    fullName: string;
    mobileNumber: string;
    dob: string;
    gender: string;
  };
  submitLabel: string;
};

const initialState: CustomerActionState = { status: "idle" };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Saving..." : label}
    </Button>
  );
}

export function CustomerForm({ action, defaultValues, submitLabel }: CustomerFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="fullName" className="text-sm font-medium text-foreground">
          Full name
        </label>
        <Input
          id="fullName"
          name="fullName"
          defaultValue={defaultValues?.fullName}
          error={state.errors?.fullName?.[0]}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="mobileNumber" className="text-sm font-medium text-foreground">
          Mobile number
        </label>
        <Input
          id="mobileNumber"
          name="mobileNumber"
          defaultValue={defaultValues?.mobileNumber}
          error={state.errors?.mobileNumber?.[0]}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="dob" className="text-sm font-medium text-foreground">
          Date of birth (optional)
        </label>
        <Input id="dob" name="dob" type="date" defaultValue={defaultValues?.dob} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="gender" className="text-sm font-medium text-foreground">
          Gender
        </label>
        <Select id="gender" name="gender" defaultValue={defaultValues?.gender ?? "UNDISCLOSED"}>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="OTHER">Other</option>
          <option value="UNDISCLOSED">Prefer not to say</option>
        </Select>
      </div>

      {state.status === "duplicate-warning" && state.duplicates && (
        <div className="rounded-md border border-warning/30 bg-warning-soft p-3 text-sm text-warning">
          <p className="font-medium">A customer with this mobile number already exists:</p>
          <ul className="mt-1 list-inside list-disc">
            {state.duplicates.map((d) => (
              <li key={d.id}>
                #{d.customerNumber} — {d.fullName}
              </li>
            ))}
          </ul>
          <input type="hidden" name="confirmDuplicate" value="true" />
          <p className="mt-2">
            Submit again to create a new customer anyway, or update the mobile number above.
          </p>
        </div>
      )}

      {state.status === "error" && state.message && (
        <p className="text-sm text-danger">{state.message}</p>
      )}

      <SubmitButton label={submitLabel} />
    </form>
  );
}
