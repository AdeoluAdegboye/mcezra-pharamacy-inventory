import { notFound } from "next/navigation";
import { resetStaffPassword } from "@/app/(dashboard)/admin/users/actions";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function StaffDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser([Role.ADMIN]);
  const { id } = await params;

  const staff = await prisma.user.findUnique({ where: { id } });
  if (!staff) notFound();

  return (
    <SlideOverPage title={`Reset password — ${staff.name}`}>
      <p className="mb-4 text-sm text-text-muted">{staff.email}</p>
      <ResetPasswordForm action={resetStaffPassword.bind(null, staff.id)} />
    </SlideOverPage>
  );
}
