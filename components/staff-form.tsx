"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { StaffActionState } from "@/app/(dashboard)/admin/users/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const initialState: StaffActionState = { status: "idle" };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Saving..." : label}
    </Button>
  );
}

export function StaffForm({
  action,
}: {
  action: (state: StaffActionState, formData: FormData) => Promise<StaffActionState>;
}) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Name
        </label>
        <Input id="name" name="name" error={state.errors?.name?.[0]} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          Email
        </label>
        <Input id="email" name="email" type="email" error={state.errors?.email?.[0]} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="role" className="text-sm font-medium text-foreground">
          Role
        </label>
        <Select id="role" name="role" defaultValue="CASHIER">
          <option value="ADMIN">Admin</option>
          <option value="PHARMACIST">Pharmacist</option>
          <option value="CASHIER">Cashier</option>
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium text-foreground">
          Temporary password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          error={state.errors?.password?.[0]}
        />
      </div>

      <SubmitButton label="Create staff account" />
    </form>
  );
}
