import { isAdmin } from "@/lib/auth";
import { AdminNavigation } from "./admin-navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const isLoggedIn = await isAdmin();

  return (
    <div className="shell admin-shell">
      <AdminNavigation isLoggedIn={isLoggedIn} />
      <main className="main admin-main">{children}</main>
    </div>
  );
}
