import Link from "next/link";
import { auth, signOut } from "@/auth";

export async function SiteHeader() {
  const session = await auth();

  return (
    <header className="topbar shell">
      <Link href="/" className="brand">
        <span className="brand-mark">P</span>
        <span>PulsePlan</span>
      </Link>

      <nav className="nav">
        <Link href="/onboarding">Onboarding</Link>
        <Link href="/plan">Plan</Link>
        <Link href="/log">Log Workout</Link>
        {session?.user ? (
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button type="submit">Sign out</button>
          </form>
        ) : (
          <Link href="/login" className="primary">
            Sign in
          </Link>
        )}
      </nav>
    </header>
  );
}
