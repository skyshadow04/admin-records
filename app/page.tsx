import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Admin Records
        </Link>
        <nav className="flex items-center gap-5">
          <Link
            href="/auth/register"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            Register
          </Link>
          <Link
            href="/auth/login"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Login
          </Link>
        </nav>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pb-24 sm:px-10">
        <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
          Your admin workspace
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
          Keep your records in order.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          A simple place to access your administrative records and daily tasks.
        </p>
      </section>
    </main>
  );
}
