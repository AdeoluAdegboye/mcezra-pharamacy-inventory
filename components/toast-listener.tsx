"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "@/lib/toast";

const TOAST_MESSAGES: Record<string, string> = {
  "customer-created": "Customer registered",
  "customer-updated": "Customer updated",
  "medicine-created": "Medicine added to inventory",
  "medicine-updated": "Medicine updated",
  "health-record-created": "Health record saved",
  "staff-created": "Staff account created",
  "password-reset": "Password reset",
};

export function ToastListener() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const toastKey = searchParams.get("toast");

  useEffect(() => {
    if (!toastKey) return;
    const message = TOAST_MESSAGES[toastKey];
    if (message) toast.success(message);

    const params = new URLSearchParams(searchParams);
    params.delete("toast");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toastKey]);

  return null;
}
