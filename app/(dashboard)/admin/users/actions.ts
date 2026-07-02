"use server";

import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { createStaffSchema, resetPasswordSchema } from "@/lib/validations/staff";

export type StaffActionState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createStaff(
  _prevState: StaffActionState,
  formData: FormData,
): Promise<StaffActionState> {
  await requireUser([Role.ADMIN]);

  const parsed = createStaffSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, role, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { status: "error", errors: { email: ["A staff account with this email already exists."] } };
  }

  const result = await auth.api.signUpEmail({ body: { name, email, password } });
  await prisma.user.update({ where: { id: result.user.id }, data: { role } });

  redirect("/admin/users?toast=staff-created");
}

export async function setStaffActive(userId: string, isActive: boolean) {
  await requireUser([Role.ADMIN]);
  await prisma.user.update({ where: { id: userId }, data: { isActive } });
  revalidatePath("/admin/users");
}

export async function resetStaffPassword(
  userId: string,
  _prevState: StaffActionState,
  formData: FormData,
): Promise<StaffActionState> {
  await requireUser([Role.ADMIN]);

  const parsed = resetPasswordSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const hashed = await hashPassword(parsed.data.password);
  const existingAccount = await prisma.account.findFirst({
    where: { userId, providerId: "credential" },
  });

  if (existingAccount) {
    await prisma.account.update({ where: { id: existingAccount.id }, data: { password: hashed } });
  } else {
    await prisma.account.create({
      data: { userId, providerId: "credential", accountId: userId, password: hashed },
    });
  }

  redirect("/admin/users?toast=password-reset");
}
