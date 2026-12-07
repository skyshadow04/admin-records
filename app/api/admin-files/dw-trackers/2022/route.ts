import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getEnabledSession } from "@/lib/authorization";
import {
  parseMasterlist2022Rows,
  WorkbookImportError,
} from "@/lib/dw-trackers-2022-import";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 64 * 1024;
const SERIAL_LOOKUP_BATCH_SIZE = 5_000;
const INSERT_BATCH_SIZE = 500;

function chunk<T>(items: T[], size: number) {
  const batches: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }
  return batches;
}

function buildImportMessage({
  imported,
  skippedExisting,
  rowsWithoutSerial,
  repeatedSerialRows,
}: {
  imported: number;
  skippedExisting: number;
  rowsWithoutSerial: number[];
  repeatedSerialRows: number;
}) {
  const messages = [
    imported > 0
      ? `Imported ${imported} new rows.`
      : "No new rows were imported.",
  ];
  if (skippedExisting > 0) {
    messages.push(
      `Skipped ${skippedExisting} rows because their S/N already exists in the tracker.`,
    );
  }
  if (rowsWithoutSerial.length > 0) {
    const listedRows = rowsWithoutSerial.slice(0, 10).join(", ");
    const remainingRows = rowsWithoutSerial.length - 10;
    messages.push(
      `Skipped ${rowsWithoutSerial.length} rows without an S/N (Excel row${rowsWithoutSerial.length === 1 ? "" : "s"} ${listedRows}${
        remainingRows > 0 ? `, and ${remainingRows} more` : ""
      }).`,
    );
  }
  if (repeatedSerialRows > 0) {
    messages.push(
      `Kept ${repeatedSerialRows} additional rows with S/N values repeated within the workbook.`,
    );
  }
  return messages.join(" ");
}

export async function POST(request: Request) {
  const session = await getEnabledSession();
  if (!session) {
    return Response.json({ error: "Sign in to import tracker data." }, { status: 401 });
  }

  const account = await prisma.account.findFirst({
    where: { userId: session.user.id, providerId: "credential" },
    select: { role: true },
  });
  if (account?.role !== "ADMIN") {
    return Response.json(
      { error: "Administrator access is required to import tracker data." },
      { status: 403 },
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_SIZE) {
    return Response.json(
      { error: "Choose an Excel file no larger than 20 MB." },
      { status: 413 },
    );
  }

  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    return Response.json({ error: "Upload an .xlsx file." }, { status: 400 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Unable to read the uploaded file." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return Response.json({ error: "Choose an .xlsx file to upload." }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return Response.json({ error: "Only .xlsx files are supported." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return Response.json(
      { error: "Choose a non-empty Excel file no larger than 20 MB." },
      { status: 400 },
    );
  }

  let parsedWorkbook;
  try {
    parsedWorkbook = await parseMasterlist2022Rows(
      await file.arrayBuffer(),
    );
  } catch (error) {
    if (error instanceof WorkbookImportError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  const serialNumbers = parsedWorkbook.rows.map(({ record }) => record.sn);
  const uniqueSerialNumbers = [...new Set(serialNumbers)];
  const existingRecordBatches = await Promise.all(
    chunk(uniqueSerialNumbers, SERIAL_LOOKUP_BATCH_SIZE).map((batch) =>
      prisma.masterlist2022.findMany({
        where: { sn: { in: batch } },
        select: { sn: true },
      }),
    ),
  );
  const existingSerialNumbers = new Set(
    existingRecordBatches.flatMap((records) => records.map(({ sn }) => sn)),
  );
  const rowsToImport = parsedWorkbook.rows.filter(
    ({ record }) => !existingSerialNumbers.has(record.sn),
  );
  const skippedExisting = parsedWorkbook.rows.length - rowsToImport.length;
  const repeatedSerialRows = serialNumbers.length - uniqueSerialNumbers.length;

  if (rowsToImport.length === 0) {
    return Response.json(
      {
        message: buildImportMessage({
          imported: 0,
          skippedExisting,
          rowsWithoutSerial: parsedWorkbook.rowsWithoutSerial,
          repeatedSerialRows,
        }),
      },
      { status: 200 },
    );
  }

  const recordsToCreate = rowsToImport.map(({ record }) => ({
    id: randomUUID(),
    ...record,
  }));
  const sponsorsToCreate = rowsToImport.flatMap(({ sponsors }, index) =>
    sponsors.map((sponsor) => ({
      id: randomUUID(),
      masterlist_id: recordsToCreate[index].id,
      ...sponsor,
    })),
  );
  const masterlistOperations = chunk(
    recordsToCreate,
    INSERT_BATCH_SIZE,
  ).map((data) => prisma.masterlist2022.createMany({ data }));
  const sponsorOperations = chunk(
    sponsorsToCreate,
    INSERT_BATCH_SIZE,
  ).map((data) => prisma.sponsor2022.createMany({ data }));
  await prisma.$transaction([...masterlistOperations, ...sponsorOperations]);

  revalidatePath("/admin-files/dw-trackers/2022");
  return Response.json(
    {
      message: buildImportMessage({
        imported: recordsToCreate.length,
        skippedExisting,
        rowsWithoutSerial: parsedWorkbook.rowsWithoutSerial,
        repeatedSerialRows,
      }),
    },
    { status: 201 },
  );
}
