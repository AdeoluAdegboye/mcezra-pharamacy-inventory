"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { customerSchema } from "@/lib/validations/customer";

export type CustomerActionState = {
  status: "idle" | "error" | "duplicate-warning";
  message?: string;
  errors?: Record<string, string[]>;
  duplicates?: { id: string; fullName: string; customerNumber: number }[];
};

function parseCustomerForm(formData: FormData) {
  return customerSchema.safeParse({
    fullName: formData.get("fullName"),
    mobileNumber: formData.get("mobileNumber"),
    dob: formData.get("dob"),
    gender: formData.get("gender"),
  });
}

export async function createCustomer(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const user = await requireUser();
  const parsed = parseCustomerForm(formData);

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const confirmDuplicate = formData.get("confirmDuplicate") === "true";
  const { fullName, mobileNumber, dob, gender } = parsed.data;

  if (!confirmDuplicate) {
    const duplicates = await prisma.customer.findMany({
      where: { mobileNumber },
      select: { id: true, fullName: true, customerNumber: true },
      take: 5,
    });
    if (duplicates.length > 0) {
      return { status: "duplicate-warning", duplicates };
    }
  }

  const customer = await prisma.customer.create({
    data: {
      fullName,
      mobileNumber,
      dob: dob ? new Date(dob) : null,
      gender,
      createdById: user.id,
    },
  });

  redirect(`/customers/${customer.id}?toast=customer-created`);
}

export async function updateCustomer(
  customerId: string,
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireUser();
  const parsed = parseCustomerForm(formData);

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const { fullName, mobileNumber, dob, gender } = parsed.data;

  await prisma.customer.update({
    where: { id: customerId },
    data: { fullName, mobileNumber, dob: dob ? new Date(dob) : null, gender },
  });

  redirect(`/customers/${customerId}?toast=customer-updated`);
}
