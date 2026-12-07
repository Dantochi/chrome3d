import Link from "next/link";
import { Menu } from "lucide-react";
import { signOut } from "@/app/login/actions";
import { btnPrimary, btnTag, container } from "@/components/ui/styles";
import { getProfile } from "@/lib/auth";
import { isDemoAdmin } from "@/lib/env";
import { Logo } from "./Logo";

/** Atlas layout: logo with boxed tags beneath it, one cream action top right. */
export async function Nav() {
  const profile = await getProfile();
  const links: [string, string][] = [
    ["/courses", "Courses"],
    ["/#reels", "Reels"],
    ...(profile ? ([["/dashboard", "My courses"]] as [string, string][]) : []),
    ...(profile?.role === "admin" || isDemoAdmin ? ([["/admin", "Admin"]] as [string, string][]) : []),
  ];
  const account = profile ? (
    <form action={signOut}>
      <button className={btnTag}>Sign out</button>
    </form>
  ) : (
    <Link href="/login" className={btnTag}>
      Sign in
    </Link>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-ink via-ink/85 to-transparent pb-4">
      <nav className={`${container} flex items-start justify-between gap-4 pt-4`} aria-label="Main">
        <div className="flex flex-col gap-2.5">
          <Logo />
          <ul className="hidden items-center gap-1.5 md:flex">
            {links.map(([href, name]) => (
              <li key={href}>
                <Link href={href} className={btnTag}>
                  {name}
                </Link>
              </li>
            ))}
            <li>{account}</li>
          </ul>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/courses" className={`${btnPrimary} !h-8 !px-3 !text-[11px]`}>
            Browse courses
          </Link>
          {/* Mobile: the tags fold into a menu that needs no JavaScript. */}
          <details className="group relative md:hidden">
            <summary
              className={`${btnTag} !h-8 cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
              aria-label="Menu"
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            </summary>
            <div className="fixed inset-x-0 top-16 border-y border-line bg-ink px-5 py-6">
              <ul className="flex flex-col gap-4">
                {links.map(([href, name]) => (
                  <li key={href}>
                    <Link href={href} className="type-display block !text-4xl">
                      {name}
                    </Link>
                  </li>
                ))}
                <li className="pt-2">{account}</li>
              </ul>
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
