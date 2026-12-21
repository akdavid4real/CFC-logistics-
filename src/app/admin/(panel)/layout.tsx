import { requireStaff } from "@/lib/auth/dal";
import { AdminShell } from "./admin-shell";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();
  return (
    <AdminShell staffName={staff.name} staffRole={staff.role}>
      {children}
    </AdminShell>
  );
}
