import type { Metadata } from "next";
import Link from "next/link";
import { container, panel, textLink } from "@/components/ui/styles";
import { isDemoAdmin } from "@/lib/env";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className={`${container} pb-20 pt-32`}>
      <nav className="flex items-center gap-6 border-b border-line pb-4" aria-label="Admin">
        <p className="label !text-signal">Admin</p>
        <Link href="/admin" className={textLink}>
          Overview
        </Link>
        <Link href="/admin/courses" className={textLink}>
          Courses
        </Link>
      </nav>
      {isDemoAdmin && (
        <div className={`${panel} mt-6 flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-6`}>
          <p className="label label-square !text-signal">Demo preview</p>
          <p className="text-sm text-muted">
            Sample courses, nothing is saved. Connect Supabase to manage real courses.
          </p>
        </div>
      )}
      {children}
    </div>
  );
}
