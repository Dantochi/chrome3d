import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { container, panel } from "@/components/ui/styles";
import { getProfile } from "@/lib/auth";
import { hasSupabase } from "@/lib/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  if (await getProfile()) redirect(target);

  return (
    <div className={`${container} grid-lines flex min-h-svh items-center justify-center pb-16 pt-28`}>
      <div className={`${panel} w-full max-w-md p-7 sm:p-9`}>
        <p className="label label-square">Chrome3d account</p>
        <h1 className="type-display mt-6">Sign in</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">Buy courses and pick up where you left off.</p>
        {!hasSupabase && (
          <p className="mt-5 rounded-card border border-line bg-raised p-3 text-sm text-muted">
            Demo mode: accounts switch on once the database is connected.
          </p>
        )}
        <div className="mt-7">
          <LoginForm next={target} />
        </div>
      </div>
    </div>
  );
}
