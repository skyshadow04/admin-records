"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

function getPayloadMessage(payload: unknown, key: "error" | "message") {
  if (typeof payload !== "object" || payload === null || !(key in payload)) {
    return null;
  }
  const value = Reflect.get(payload, key);
  return typeof value === "string" ? value : null;
}

export function DwTrackers2022Upload() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    try {
      const response = await fetch("/api/admin-files/dw-trackers/2022", {
        method: "POST",
        body: new FormData(form),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        setErrorMessage(
          getPayloadMessage(payload, "error") ??
            "Unable to import the Excel file.",
        );
        return;
      }

      setSuccessMessage(
        getPayloadMessage(payload, "message") ?? "The workbook import completed.",
      );
      form.reset();
      router.refresh();
    } catch (error) {
      console.error("DW tracker Excel import failed.", error);
      setErrorMessage("Unable to complete the import. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Import 2022 tracker</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Upload an .xlsx workbook to import all data rows from the first
        worksheet. Existing serial numbers are skipped; rows without a serial
        number are skipped and reported.
      </p>
      <form className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end" onSubmit={handleSubmit}>
        <div className="min-w-0 flex-1">
          <label htmlFor="tracker-workbook" className="text-sm font-medium">
            Excel workbook
          </label>
          <input
            id="tracker-workbook"
            name="file"
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            required
            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Importing..." : "Import all rows"}
        </button>
      </form>
      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p role="status" className="mt-4 text-sm text-emerald-700">
          {successMessage}
        </p>
      )}
    </section>
  );
}
