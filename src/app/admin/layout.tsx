import type { Metadata } from "next";
import { logout } from "./login/actions";
import { AdminShell } from "@/components/admin/admin-shell";

// Keep the admin panel out of search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell logout={logout}>{children}</AdminShell>;
}
