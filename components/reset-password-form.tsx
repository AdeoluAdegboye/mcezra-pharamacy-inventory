"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { StaffActionState } from "@/app/(dashboard)/admin/users/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: StaffActionState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? "Saving..." : "Set new password"}
    </Button>
  );
}

export function ResetPasswordForm({
  action,
}: {
  action: (state: StaffActionState, formData: FormData) => Promise<StaffActionState>;
}) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium text-foreground">
          New password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          error={state.errors?.password?.[0]}
        />
      </div>
      <SubmitButton />
    </form>
  );
}
