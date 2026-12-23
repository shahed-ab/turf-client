import type { ReactNode } from "react";
import DashboardShell from "@/components/DashboardShell";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="OWNER">{children}</DashboardShell>;
}
