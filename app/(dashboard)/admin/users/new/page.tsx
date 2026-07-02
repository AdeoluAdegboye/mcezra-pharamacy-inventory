import { createStaff } from "@/app/(dashboard)/admin/users/actions";
import { StaffForm } from "@/components/staff-form";
import { SlideOverPage } from "@/components/slide-over-page";
import { Role } from "@/lib/generated/prisma/enums";
import { requireUser } from "@/lib/session";

export default async function NewStaffPage() {
  await requireUser([Role.ADMIN]);

  return (
    <SlideOverPage title="New staff account">
      <StaffForm action={createStaff} />
    </SlideOverPage>
  );
}
