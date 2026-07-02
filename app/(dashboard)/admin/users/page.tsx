import { KeyRound, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { setStaffActive } from "@/app/(dashboard)/admin/users/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { Role } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function StaffUsersPage() {
  await requireUser([Role.ADMIN]);

  const staff = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <LinkButton href="/admin/users/new">
          <UserPlus className="h-4 w-4" />
          New staff account
        </LinkButton>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Status</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody zebra>
          {staff.map((s) => (
            <Tr key={s.id} className={!s.isActive ? "opacity-50" : ""}>
              <Td className="font-medium text-foreground">{s.name}</Td>
              <Td>{s.email}</Td>
              <Td>
                <Badge variant="info">{s.role}</Badge>
              </Td>
              <Td>
                <Badge variant={s.isActive ? "success" : "neutral"}>
                  {s.isActive ? "Active" : "Deactivated"}
                </Badge>
              </Td>
              <Td>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/admin/users/${s.id}`}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Reset password
                  </Link>
                  <form action={setStaffActive.bind(null, s.id, !s.isActive)}>
                    <Button type="submit" variant={s.isActive ? "danger" : "secondary"}>
                      {s.isActive ? "Deactivate" : "Reactivate"}
                    </Button>
                  </form>
                </div>
              </Td>
            </Tr>
          ))}
          {staff.length === 0 && (
            <Tr>
              <Td colSpan={5} className="p-0">
                <EmptyState icon={<Users className="h-5 w-5" />} title="No staff accounts yet" />
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>
    </div>
  );
}
