import { Home, Package, ShoppingCart, HeartPulse, UserCog, Users } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ToastListener } from "@/components/toast-listener";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Sidebar, SidebarLink } from "@/components/ui/sidebar";
import { Topbar } from "@/components/ui/topbar";
import { Role } from "@/lib/generated/prisma/enums";
import { requireUser } from "@/lib/session";

const CLINICAL_ROLES: Role[] = [Role.ADMIN, Role.PHARMACIST];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="flex min-h-screen flex-1 bg-background">
      <Sidebar>
        <SidebarLink
          href="/"
          icon={<Home className="h-[18px] w-[18px] shrink-0" />}
          label="Dashboard"
        />
        <SidebarLink
          href="/customers"
          icon={<Users className="h-[18px] w-[18px] shrink-0" />}
          label="Customers"
        />
        <SidebarLink
          href="/inventory"
          icon={<Package className="h-[18px] w-[18px] shrink-0" />}
          label="Inventory"
        />
        <SidebarLink
          href="/sales"
          icon={<ShoppingCart className="h-[18px] w-[18px] shrink-0" />}
          label="Sales"
        />
        {CLINICAL_ROLES.includes(user.role) && (
          <SidebarLink
            href="/customers"
            icon={<HeartPulse className="h-[18px] w-[18px] shrink-0" />}
            label="Health Records"
            trackActive={false}
          />
        )}
        {user.role === Role.ADMIN && (
          <SidebarLink
            href="/admin/users"
            icon={<UserCog className="h-[18px] w-[18px] shrink-0" />}
            label="Staff"
          />
        )}
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar>
          <ThemeToggle />
          <div className="flex items-center gap-2 border-l border-border pl-3">
            <Avatar name={user.name} />
            <div className="hidden flex-col sm:flex">
              <span className="text-sm font-medium text-foreground">{user.name}</span>
              <Badge variant="info" className="w-fit">
                {user.role}
              </Badge>
            </div>
          </div>
          <SignOutButton />
        </Topbar>
        <main className="mx-auto w-full max-w-7xl flex-1 p-6 lg:p-8">{children}</main>
      </div>
      <ToastListener />
    </div>
  );
}
