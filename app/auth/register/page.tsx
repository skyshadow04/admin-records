import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 py-12 text-slate-900">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          Registration is closed
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Accounts are created by an administrator. Contact your administrator
          to request access.
        </p>
        <Link
          href="/auth/login"
          className="mt-6 inline-block font-medium text-slate-900 underline underline-offset-4"
        >
          Return to login
        </Link>
      </section>
    </main>
  );
}