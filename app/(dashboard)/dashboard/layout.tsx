import { DashboardNav } from "@/components/dashboard/nav";
import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl p-5 md:p-10">
      <div className="mb-4 flex items-center justify-end gap-2 text-sm text-muted">
        <span>{user.email}</span>
        <Link href="/api/auth/logout" className="rounded bg-slate-700 px-3 py-1 text-slate-100">
          Logout
        </Link>
      </div>
      <DashboardNav />
      {children}
    </div>
  );
}
