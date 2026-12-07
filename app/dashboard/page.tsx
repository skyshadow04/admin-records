import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <main className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Admin Records
        </Link>
        <SignOutButton />
      </header>
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pb-24 sm:px-10">
        <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Your admin workspace
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
          Welcome, {session.user.name}.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          You are signed in and ready to manage your administrative records.
        </p>
      </section>
    </main>
  );
}