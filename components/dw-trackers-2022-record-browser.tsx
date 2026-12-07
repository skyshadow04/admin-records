"use client";

import { useMemo, useState } from "react";

const PAGE_SIZE = 50;
const serialNumberCollator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

export type DwTracker2022Sponsor = {
  id: string;
  name_of_sponsor: string;
  sponsor_contact_num: string | null;
  deployment_date: string | null;
  replacement_for: string | null;
  date_of_return: string | null;
  replace_by: string | null;
  reason_of_return: string | null;
};

export type DwTracker2022Record = {
  id: string;
  sn: string;
  agent_code: string | null;
  employee_code: string | null;
  name_of_housemaid: string;
  nationality: string | null;
  passport_num: string | null;
  passport_expiry: string | null;
  date_of_birth: string | null;
  age: string | null;
  experience_status: boolean | null;
  date_of_arrival: string | null;
  joining_date: string | null;
  maid_status: string | null;
  curr_visa_status: string | null;
  date_of_visa_expiry: string | null;
  remaining_days: string | null;
  passport_handover: string | null;
  package_details: string | null;
  marketing: string | null;
  contract_status: string | null;
  housemaid_status: string | null;
  sponsors: DwTracker2022Sponsor[];
};

function getFilterOptions(values: (string | null)[]) {
  return [...new Set(values.filter((value): value is string => Boolean(value)))]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)) {
    return value;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const hasTime = value.includes("T") && (
    date.getUTCHours() !== 0 ||
    date.getUTCMinutes() !== 0 ||
    date.getUTCSeconds() !== 0
  );
  return hasTime
    ? date.toLocaleString("en-GB", {
        timeZone: "UTC",
        dateStyle: "short",
        timeStyle: "short",
      })
    : date.toLocaleDateString("en-GB", { timeZone: "UTC" });
}

function RecordField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-indigo-500">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-slate-800">{value || "—"}</dd>
    </div>
  );
}

export function DwTrackers2022RecordBrowser({
  records,
}: {
  records: DwTracker2022Record[];
}) {
  const [nameSearch, setNameSearch] = useState("");
  const [agentCodeFilter, setAgentCodeFilter] = useState("");
  const [nationalityFilter, setNationalityFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [contractFilter, setContractFilter] = useState("");
  const [officeSponsorFilter, setOfficeSponsorFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const nationalities = useMemo(
    () => getFilterOptions(records.map((record) => record.nationality)),
    [records],
  );
  const contracts = useMemo(
    () => getFilterOptions(records.map((record) => record.contract_status)),
    [records],
  );
  const officeSponsors = useMemo(
    () => getFilterOptions(records.map((record) => record.housemaid_status)),
    [records],
  );

  const filteredRecords = useMemo(() => {
    const nameQuery = nameSearch.trim().toLowerCase();
    const agentCodeQuery = agentCodeFilter.trim().toLowerCase();

    return records
      .filter((record) => {
        const matchesName =
          !nameQuery ||
          record.name_of_housemaid.toLowerCase().includes(nameQuery);
        const matchesAgentCode =
          !agentCodeQuery ||
          (record.agent_code ?? "").toLowerCase().includes(agentCodeQuery);
        const matchesNationality =
          !nationalityFilter || record.nationality === nationalityFilter;
        const matchesExperience =
          !experienceFilter ||
          (experienceFilter === "with" && record.experience_status === true) ||
          (experienceFilter === "without" &&
            record.experience_status === false) ||
          (experienceFilter === "unspecified" &&
            record.experience_status === null);
        const matchesContract =
          !contractFilter || record.contract_status === contractFilter;
        const matchesOfficeSponsor =
          !officeSponsorFilter ||
          record.housemaid_status === officeSponsorFilter;

        return (
          matchesName &&
          matchesAgentCode &&
          matchesNationality &&
          matchesExperience &&
          matchesContract &&
          matchesOfficeSponsor
        );
      })
      .sort((a, b) => serialNumberCollator.compare(a.sn, b.sn));
  }, [
    records,
    nameSearch,
    agentCodeFilter,
    nationalityFilter,
    experienceFilter,
    contractFilter,
    officeSponsorFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / PAGE_SIZE),
  );
  const page = Math.min(currentPage, totalPages);
  const visibleRecords = filteredRecords.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );
  const firstRecordNumber =
    filteredRecords.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastRecordNumber = Math.min(page * PAGE_SIZE, filteredRecords.length);

  function clearFilters() {
    setNameSearch("");
    setAgentCodeFilter("");
    setNationalityFilter("");
    setExperienceFilter("");
    setContractFilter("");
    setOfficeSponsorFilter("");
    setCurrentPage(1);
  }

  return (
    <>
      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight text-indigo-950">
            Tracker records
          </h2>
          <p className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800">
            Showing {firstRecordNumber}–{lastRecordNumber} of{" "}
            {filteredRecords.length} matching records
          </p>
        </div>

        <div className="mt-5 grid gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 p-4 shadow-sm sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
          <div>
            <label
              htmlFor="tracker-name-search"
              className="text-xs font-semibold uppercase tracking-wide text-indigo-900"
            >
              Search name
            </label>
            <input
              id="tracker-name-search"
              type="search"
              value={nameSearch}
              onChange={(event) => {
                setNameSearch(event.currentTarget.value);
                setCurrentPage(1);
              }}
              placeholder="Enter a housemaid name"
              className="mt-1 block w-full rounded-xl border border-indigo-100 bg-white px-3 py-2 text-sm shadow-sm transition placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label
              htmlFor="tracker-agent-code"
              className="text-xs font-semibold uppercase tracking-wide text-indigo-900"
            >
              Agent code
            </label>
            <input
              id="tracker-agent-code"
              type="search"
              value={agentCodeFilter}
              onChange={(event) => {
                setAgentCodeFilter(event.currentTarget.value);
                setCurrentPage(1);
              }}
              placeholder="Enter an agent code"
              className="mt-1 block w-full rounded-xl border border-indigo-100 bg-white px-3 py-2 text-sm shadow-sm transition placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label
              htmlFor="tracker-nationality"
              className="text-xs font-semibold uppercase tracking-wide text-indigo-900"
            >
              Nationality
            </label>
            <select
              id="tracker-nationality"
              value={nationalityFilter}
              onChange={(event) => {
                setNationalityFilter(event.currentTarget.value);
                setCurrentPage(1);
              }}
              className="mt-1 block w-full rounded-xl border border-indigo-100 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All nationalities</option>
              {nationalities.map((nationality) => (
                <option key={nationality} value={nationality}>
                  {nationality}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="tracker-experience"
              className="text-xs font-semibold uppercase tracking-wide text-indigo-900"
            >
              Experience status
            </label>
            <select
              id="tracker-experience"
              value={experienceFilter}
              onChange={(event) => {
                setExperienceFilter(event.currentTarget.value);
                setCurrentPage(1);
              }}
              className="mt-1 block w-full rounded-xl border border-indigo-100 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All experience statuses</option>
              <option value="with">With experience</option>
              <option value="without">Without experience</option>
              <option value="unspecified">Unspecified</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="tracker-contract"
              className="text-xs font-semibold uppercase tracking-wide text-indigo-900"
            >
              Contract status
            </label>
            <select
              id="tracker-contract"
              value={contractFilter}
              onChange={(event) => {
                setContractFilter(event.currentTarget.value);
                setCurrentPage(1);
              }}
              className="mt-1 block w-full rounded-xl border border-indigo-100 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All contract statuses</option>
              {contracts.map((contract) => (
                <option key={contract} value={contract}>
                  {contract}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="tracker-office-sponsor"
              className="text-xs font-semibold uppercase tracking-wide text-indigo-900"
            >
              Office/sponsor
            </label>
            <select
              id="tracker-office-sponsor"
              value={officeSponsorFilter}
              onChange={(event) => {
                setOfficeSponsorFilter(event.currentTarget.value);
                setCurrentPage(1);
              }}
              className="mt-1 block w-full rounded-xl border border-indigo-100 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All office/sponsor values</option>
              {officeSponsors.map((officeSponsor) => (
                <option key={officeSponsor} value={officeSponsor}>
                  {officeSponsor}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end sm:col-span-2 lg:col-span-3">
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
            >
              Clear filters
            </button>
          </div>
        </div>

        {visibleRecords.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 to-white p-6 text-sm text-slate-600">
            {records.length === 0
              ? "No 2022 tracker records have been imported yet."
              : "No records match the selected search and filters."}
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {visibleRecords.map((record) => (
              <li key={record.id}>
                <details className="rounded-xl border border-indigo-100 bg-white p-2.5 shadow-sm transition hover:border-violet-300 hover:shadow-md sm:p-3">
                  <summary className="cursor-pointer rounded-lg bg-gradient-to-r from-indigo-50 via-white to-fuchsia-50 px-3 py-2 text-sm font-semibold leading-snug text-indigo-950 marker:text-violet-500 transition hover:from-indigo-100 hover:to-fuchsia-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:text-base">
                    {record.name_of_housemaid}
                  </summary>
                  <div className="mt-5">
                    <h3 className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
                      S/N {record.sn}
                    </h3>
                    <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                      <RecordField
                        label="Agent code"
                        value={record.agent_code ?? ""}
                      />
                      <RecordField
                        label="Employee code"
                        value={record.employee_code ?? ""}
                      />
                      <RecordField
                        label="Nationality"
                        value={record.nationality ?? ""}
                      />
                      <RecordField
                        label="Passport no."
                        value={record.passport_num ?? ""}
                      />
                      <RecordField
                        label="Passport expiry"
                        value={record.passport_expiry ?? ""}
                      />
                      <RecordField
                        label="Date of birth"
                        value={formatDate(record.date_of_birth)}
                      />
                      <RecordField label="Age" value={record.age ?? ""} />
                      <RecordField
                        label="Experience"
                        value={
                          record.experience_status === null
                            ? ""
                            : record.experience_status
                              ? "With"
                              : "Without"
                        }
                      />
                      <RecordField
                        label="Date of arrival"
                        value={formatDate(record.date_of_arrival)}
                      />
                      <RecordField
                        label="Joining date"
                        value={formatDate(record.joining_date)}
                      />
                      <RecordField
                        label="Joining office"
                        value={record.maid_status ?? ""}
                      />
                      <RecordField
                        label="Current visa status"
                        value={record.curr_visa_status ?? ""}
                      />
                      <RecordField
                        label="Visa expiry"
                        value={record.date_of_visa_expiry ?? ""}
                      />
                      <RecordField
                        label="Remaining days"
                        value={record.remaining_days ?? ""}
                      />
                      <RecordField
                        label="Passport hand over"
                        value={record.passport_handover ?? ""}
                      />
                      <RecordField
                        label="Package"
                        value={record.package_details ?? ""}
                      />
                      <RecordField
                        label="Marketing"
                        value={record.marketing ?? ""}
                      />
                      <RecordField
                        label="Contract"
                        value={record.contract_status ?? ""}
                      />
                      <RecordField
                        label="Office/sponsor"
                        value={record.housemaid_status ?? ""}
                      />
                    </dl>

                    <div className="mt-6 border-t border-indigo-100 pt-4">
                      <h4 className="text-sm font-bold text-indigo-900">
                        Sponsors ({record.sponsors.length})
                      </h4>
                      {record.sponsors.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-600">
                          No sponsor details recorded.
                        </p>
                      ) : (
                        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {record.sponsors.map((sponsor) => (
                            <li
                              key={sponsor.id}
                              className="rounded-xl border border-cyan-100 bg-gradient-to-br from-white to-cyan-50 p-4 text-sm"
                            >
                              <p className="font-medium">
                                {sponsor.name_of_sponsor}
                              </p>
                              {sponsor.sponsor_contact_num && (
                                <p className="mt-1 text-slate-600">
                                  {sponsor.sponsor_contact_num}
                                </p>
                              )}
                              <dl className="mt-3">
                                <RecordField
                                  label="1st deployment date"
                                  value={formatDate(sponsor.deployment_date)}
                                />
                              </dl>
                              {(sponsor.replacement_for ||
                                sponsor.date_of_return ||
                                sponsor.replace_by ||
                                sponsor.reason_of_return) && (
                                <dl className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                                  <RecordField
                                    label="Replacement for"
                                    value={sponsor.replacement_for ?? ""}
                                  />
                                  <RecordField
                                    label="Date of return"
                                    value={formatDate(sponsor.date_of_return)}
                                  />
                                  <RecordField
                                    label="Replace by"
                                    value={sponsor.replace_by ?? ""}
                                  />
                                  <RecordField
                                    label="Reason of return"
                                    value={sponsor.reason_of_return ?? ""}
                                  />
                                </dl>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Tracker record pagination"
            className="mt-6 flex items-center justify-between rounded-xl border border-indigo-100 bg-white p-3 shadow-sm"
          >
            <span className="text-sm font-medium text-indigo-900">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setCurrentPage(page - 1)}
                className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setCurrentPage(page + 1)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                Next
              </button>
            </div>
          </nav>
        )}
      </section>
    </>
  );
}
