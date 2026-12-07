import { DwTrackers2022RecordBrowser } from "@/components/dw-trackers-2022-record-browser";
import { DwTrackers2022Upload } from "@/components/dw-trackers-2022-upload";
import { getEnabledSession } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export default async function DwTrackers2022Page() {
  const session = await getEnabledSession();
  const [records, account] = await Promise.all([
    prisma.masterlist2022.findMany({
      include: { sponsors: true },
    }),
    session
      ? prisma.account.findFirst({
          where: {
            userId: session.user.id,
            providerId: "credential",
          },
          select: { role: true },
        })
      : Promise.resolve(null),
  ]);

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12 text-slate-900 sm:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <h1 className="text-3xl font-semibold tracking-tight">DW Trackers 2022</h1>
        <p className="mt-3 text-slate-600">
          Import all data rows from a workbook. Existing serial numbers are
          skipped, and tracker records are shown in ascending serial order.
        </p>

        {account?.role === "ADMIN" && <DwTrackers2022Upload />}

        <DwTrackers2022RecordBrowser records={records} />
      </div>
    </main>
  );
}
