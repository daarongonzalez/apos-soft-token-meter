import { auth } from "@/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-white px-6 py-4">
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/dashboard" className="font-display text-lg font-bold text-[var(--primary)]">
            Token Meter
          </Link>
          <nav className="flex gap-4 text-sm text-[var(--fg-muted)]">
            <Link href="/dashboard" className="hover:text-[var(--fg)]">
              Dashboard
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-sm text-[var(--fg-muted)]">
          <span>{session.user.email}</span>
          <SignOutButton />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
    </div>
  );
}
