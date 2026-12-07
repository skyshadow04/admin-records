import Link from "next/link";
import { AccountManager } from "@/components/account-manager";
import { requireAdminUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

const ACCOUNT_PAGE_SIZE = 10;

type SuperadminPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SuperadminPage({
  searchParams,
}: SuperadminPageProps) {
  const { userId } = await requireAdminUser();
  const { page: pageParam } = await searchParams;
  const requestedPage = Array.isArray(pageParam) ? pageParam[0] : pageParam;
  const parsedPage = Number(requestedPage);
  const requestedPageNumber =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [totalUsers, enabledAdminCount] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({
      where: {
        isEnabled: true,
        accounts: {
          some: { providerId: "credential", role: "ADMIN" },
        },
      },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalUsers / ACCOUNT_PAGE_SIZE));
  const page = Math.min(requestedPageNumber, totalPages);
  const users = await prisma.user.findMany({
    skip: (page - 1) * ACCOUNT_PAGE_SIZE,
    take: ACCOUNT_PAGE_SIZE,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      isEnabled: true,
      accounts: {
        where: { providerId: "credential" },
        select: { role: true },
      },
    },
  });

  const managedAccounts = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    isEnabled: user.isEnabled,
    role: user.accounts[0]?.role ?? "USER",
  }));

  return (
    <main className="min-h-screen px-6 py-16 text-slate-900 sm:px-10">
      <div className="mx-auto w-full max-w-6xl">
        <Link
          href="/dashboard"
          className="font-medium text-slate-900 underline underline-offset-4"
        >
          Back to dashboard
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          Account management
        </h1>
        <p className="mt-3 text-slate-600">
          Create user accounts and enable them when they are ready to sign in.
        </p>
        <AccountManager
          accounts={managedAccounts}
          currentAdminId={userId}
          enabledAdminCount={enabledAdminCount}
          page={page}
          totalPages={totalPages}
          totalUsers={totalUsers}
        />
      </div>
    </main>
  );
}