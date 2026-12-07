import Link from "next/link";
import { redirect } from "next/navigation";
import { getEnabledSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await getEnabledSession();

  if (!session) {
    redirect("/auth/login");
  }

  const account = await prisma.account.findFirst({
    where: {
      userId: session.user.id,
      providerId: "credential",
    },
    select: {
      role: true,
    },
  });
  const isAdmin = account?.role === "ADMIN";

  return (
    <main className="flex min-h-screen flex-col text-slate-900">
      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16 sm:px-10">
        <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Your admin workspace
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
          Welcome, {session.user.name}.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          You are signed in and ready to manage your administrative records.
        </p>
        <p className="mt-4 text-sm font-medium text-slate-500">
          {isAdmin ? "Administrator" : "Normal user"}
        </p>
        {isAdmin && (
          <Link
            href="/superadmin"
            className="mt-6 w-fit font-medium text-slate-900 underline underline-offset-4"
          >
            Open superadmin
          </Link>
        )}
      </section>
    </main>
  );
}