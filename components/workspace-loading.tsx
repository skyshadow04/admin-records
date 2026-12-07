export function WorkspaceLoading() {
  return (
    <main className="min-h-screen px-6 py-10 sm:px-10" role="status">
      <span className="sr-only">Loading page</span>
      <div
        aria-hidden="true"
        className="mx-auto max-w-7xl animate-pulse space-y-6"
      >
        <div className="h-8 w-64 rounded-lg bg-gradient-to-r from-indigo-100 via-violet-100 to-fuchsia-100" />
        <div className="h-4 w-96 max-w-full rounded bg-slate-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-28 rounded-2xl border border-indigo-100 bg-indigo-50/70" />
          <div className="h-28 rounded-2xl border border-violet-100 bg-violet-50/70" />
          <div className="h-28 rounded-2xl border border-fuchsia-100 bg-fuchsia-50/70" />
        </div>
        <div className="space-y-3">
          <div className="h-14 rounded-xl border border-slate-100 bg-white" />
          <div className="h-14 rounded-xl border border-slate-100 bg-white" />
          <div className="h-14 rounded-xl border border-slate-100 bg-white" />
        </div>
      </div>
    </main>
  );
}
