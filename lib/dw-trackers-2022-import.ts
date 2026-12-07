import ExcelJS from "exceljs";

export class WorkbookImportError extends Error {}

type FieldName =
  | "sn"
  | "agent_code"
  | "employee_code"
  | "name_of_housemaid"
  | "nationality"
  | "passport_num"
  | "passport_expiry"
  | "date_of_birth"
  | "age"
  | "experience_status"
  | "date_of_arrival"
  | "joining_date"
  | "maid_status"
  | "curr_visa_status"
  | "date_of_visa_expiry"
  | "remaining_days"
  | "passport_handover"
  | "package_details"
  | "marketing"
  | "contract_status"
  | "housemaid_status";

type HeaderDefinition = {
  key: FieldName;
  label: string;
  aliases: string[];
  required: boolean;
};

const HEADER_ROW_NUMBER = 3;
const FIRST_DATA_ROW_NUMBER = 4;

const headers: HeaderDefinition[] = [
  { key: "sn", label: "S/N", aliases: ["s/n", "sn"], required: true },
  { key: "agent_code", label: "AGENT CODE", aliases: ["agent code"], required: false },
  {
    key: "employee_code",
    label: "EMPLOYEE CODE",
    aliases: ["employee code"],
    required: false,
  },
  {
    key: "name_of_housemaid",
    label: "NAME OF HOUSEMAID",
    aliases: ["name of housemaid"],
    required: true,
  },
  { key: "nationality", label: "NATIONALITY", aliases: ["nationality"], required: false },
  {
    key: "passport_num",
    label: "PASSPORT NO.",
    aliases: ["passport no", "passport number"],
    required: false,
  },
  {
    key: "passport_expiry",
    label: "PASSPORT EXPIRY",
    aliases: ["passport expiry"],
    required: false,
  },
  {
    key: "date_of_birth",
    label: "DATE OF BIRTH",
    aliases: ["date of birth"],
    required: false,
  },
  { key: "age", label: "AGE", aliases: ["age"], required: false },
  {
    key: "experience_status",
    label: "WITH/WITHOUT EXPERIENCE",
    aliases: ["with/without experience"],
    required: false,
  },
  {
    key: "date_of_arrival",
    label: "DATE OF ARRIVAL",
    aliases: ["date of arrival"],
    required: false,
  },
  {
    key: "joining_date",
    label: "JOINING DATE",
    aliases: ["joining date"],
    required: false,
  },
  {
    key: "maid_status",
    label: "JOINING OFFICE",
    aliases: ["joining office"],
    required: false,
  },
  {
    key: "curr_visa_status",
    label: "CURRENT VISA STATUS",
    aliases: ["current visa status"],
    required: false,
  },
  {
    key: "date_of_visa_expiry",
    label: "DATE OF VISA EXPIRY",
    aliases: ["date of visa expiry"],
    required: false,
  },
  {
    key: "remaining_days",
    label: "REMAINING DAYS",
    aliases: ["remaining days"],
    required: false,
  },
  {
    key: "passport_handover",
    label: "PASSPORT HAND OVER",
    aliases: ["passport hand over", "passport handover"],
    required: false,
  },
  { key: "package_details", label: "PACKAGE", aliases: ["package"], required: false },
  { key: "marketing", label: "MARKETING", aliases: ["marketing"], required: false },
  {
    key: "contract_status",
    label: "WITH/WITHOUT CONTRACT",
    aliases: ["with/without contract"],
    required: false,
  },
  {
    key: "housemaid_status",
    label: "OFFICE/SPONSOR",
    aliases: ["office/sponsor"],
    required: false,
  },
];

type HeaderCell = { normalized: string; columnNumber: number };

type SponsorColumnGroup = {
  sponsor: number;
  deploymentDate?: number;
  replacementFor?: number;
  dateOfReturn?: number;
  replaceBy?: number;
  reasonOfReturn?: number;
};

function isSponsorHeader(value: string) {
  return /^nameof(?:(?:\d+)(?:st|nd|rd|th))?sponsormobile(?:number)?$/.test(
    value,
  );
}

function isDeploymentDateHeader(value: string) {
  return /^(?:(?:\d+)(?:st|nd|rd|th)|first)?deploymentdate$/.test(value);
}

function findSponsorColumnGroups(headerCells: HeaderCell[]): SponsorColumnGroup[] {
  const sponsorHeaders = headerCells.filter(({ normalized }) =>
    isSponsorHeader(normalized),
  );

  return sponsorHeaders.map(({ columnNumber: sponsor }, index) => {
    const previousSponsor = sponsorHeaders[index - 1]?.columnNumber ?? 0;
    const nextSponsor =
      sponsorHeaders[index + 1]?.columnNumber ?? Number.POSITIVE_INFINITY;
    const deploymentDate = headerCells
      .filter(
        ({ columnNumber, normalized }) =>
          columnNumber > previousSponsor &&
          columnNumber < sponsor &&
          isDeploymentDateHeader(normalized),
      )
      .at(-1)?.columnNumber;
    const nextDeploymentDate = headerCells.find(
      ({ columnNumber, normalized }) =>
        columnNumber > sponsor &&
        columnNumber < nextSponsor &&
        isDeploymentDateHeader(normalized),
    )?.columnNumber;
    const groupEnd = nextDeploymentDate ?? nextSponsor;
    const metadataHeaders = headerCells.filter(
      ({ columnNumber }) => columnNumber > sponsor && columnNumber < groupEnd,
    );
    const findMetadataColumn = (name: string) =>
      metadataHeaders.find(({ normalized }) => normalized === name)
        ?.columnNumber;

    return {
      sponsor,
      deploymentDate,
      replacementFor: findMetadataColumn("replacementfor"),
      dateOfReturn: findMetadataColumn("dateofreturn"),
      replaceBy: findMetadataColumn("replaceby"),
      reasonOfReturn: findMetadataColumn("reasonofreturn"),
    };
  });
}

export type ParsedMasterlist2022Row = {
  record: {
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
  };
  sponsors: {
    deployment_date: string | null;
    name_of_sponsor: string;
    sponsor_contact_num: string | null;
    replacement_for: string | null;
    date_of_return: string | null;
    replace_by: string | null;
    reason_of_return: string | null;
  }[];
};

export type ParsedMasterlist2022Workbook = {
  rows: ParsedMasterlist2022Row[];
  rowsWithoutSerial: number[];
};

const serialNumberCollator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function parseDate(value: unknown, label: string): Date;
function parseDate(value: unknown, label: string, optional: true): Date | null;
function parseDate(
  value: unknown,
  label: string,
  optional = false,
): Date | null {
  if (value === null || value === undefined || value === "") {
    if (optional) {
      return null;
    }
    throw new WorkbookImportError(`Enter a value for ${label}.`);
  }

  let date: Date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    date = new Date(Date.UTC(1899, 11, 30) + Math.round(value * 86_400_000));
  } else if (typeof value === "string") {
    const text = value.trim();
    const dayFirst = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
    if (dayFirst) {
      const day = Number(dayFirst[1]);
      const month = Number(dayFirst[2]);
      const rawYear = Number(dayFirst[3]);
      const year = rawYear < 100 ? 2000 + rawYear : rawYear;
      date = new Date(
        Date.UTC(year, month - 1, day),
      );
      if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      ) {
        throw new WorkbookImportError(`Enter a valid date for ${label}.`);
      }
    } else {
      date = new Date(text);
    }
  } else {
    throw new WorkbookImportError(`Enter a valid date for ${label}.`);
  }

  if (Number.isNaN(date.getTime())) {
    throw new WorkbookImportError(`Enter a valid date for ${label}.`);
  }

  return date;
}

function parseExperienceStatus(value: string) {
  const normalized = value.trim().toLowerCase();
  const compact = normalized.replace(/[^a-z0-9]/g, "");
  if (
    normalized.startsWith("without") ||
    normalized.startsWith("no exp") ||
    normalized.startsWith("non experience") ||
    compact.startsWith("woexperience") ||
    compact.startsWith("noexperience") ||
    compact.startsWith("nonexperience") ||
    normalized === "no" ||
    normalized === "false" ||
    normalized === "0"
  ) {
    return false;
  }
  if (
    normalized.startsWith("with") ||
    normalized === "yes" ||
    normalized === "true" ||
    normalized === "1"
  ) {
    return true;
  }
  throw new WorkbookImportError(
    'Use values such as "With Experience" or "W / O Experience" for WITH/WITHOUT EXPERIENCE.',
  );
}

function parseOptionalExperienceStatus(value: string) {
  if (
    ["direct hire", "no info", "not mentioned"].includes(
      value.trim().toLowerCase(),
    )
  ) {
    return null;
  }
  return value ? parseExperienceStatus(value) : null;
}

function splitSponsorDetails(value: string) {
  const separatorIndex = value.indexOf("/");
  if (separatorIndex < 0) {
    return {
      name_of_sponsor: value,
      sponsor_contact_num: null,
    };
  }

  const name = value.slice(0, separatorIndex).trim();
  const contact = value.slice(separatorIndex + 1).trim();
  if (
    !name ||
    !contact ||
    !/^\+?[\d\s().-]+$/.test(contact) ||
    !/\d/.test(contact)
  ) {
    return {
      name_of_sponsor: value,
      sponsor_contact_num: null,
    };
  }

  return {
    name_of_sponsor: name,
    sponsor_contact_num: contact,
  };
}

export async function parseMasterlist2022Rows(
  buffer: ArrayBuffer,
): Promise<ParsedMasterlist2022Workbook> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer);
  } catch {
    throw new WorkbookImportError("Unable to read this .xlsx workbook.");
  }

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new WorkbookImportError("The workbook does not contain a worksheet.");
  }

  const headerRow = worksheet.getRow(HEADER_ROW_NUMBER);
  const headerColumns = new Map<string, number>();
  const headerCells: HeaderCell[] = [];
  for (let columnNumber = 1; columnNumber <= worksheet.columnCount; columnNumber++) {
    const normalized = normalizeHeader(headerRow.getCell(columnNumber).text.trim());
    if (normalized) {
      headerColumns.set(normalized, columnNumber);
      headerCells.push({ normalized, columnNumber });
    }
  }
  const sponsorColumnGroups = findSponsorColumnGroups(headerCells);

  const fieldColumns = new Map<FieldName, number>();
  for (const header of headers) {
    const columnNumber = header.aliases
      .map((alias) => headerColumns.get(normalizeHeader(alias)))
      .find((column) => column !== undefined);
    if (columnNumber === undefined) {
      if (header.required) {
        throw new WorkbookImportError(`Missing required column: ${header.label}.`);
      }
      continue;
    }
    fieldColumns.set(header.key, columnNumber);
  }

  const dataRowNumbers: number[] = [];
  const rowsWithoutSerial: number[] = [];
  const serialNumberColumn = fieldColumns.get("sn");
  const nameColumn = fieldColumns.get("name_of_housemaid");
  if (serialNumberColumn === undefined || nameColumn === undefined) {
    throw new WorkbookImportError("Missing required columns for the data rows.");
  }
  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber < FIRST_DATA_ROW_NUMBER) {
      return;
    }

    const serialNumber = row.getCell(serialNumberColumn).text.trim();
    const name = row.getCell(nameColumn).text.trim();
    if (!serialNumber && !name) {
      return;
    }
    if (!serialNumber) {
      rowsWithoutSerial.push(rowNumber);
      return;
    }
    dataRowNumbers.push(rowNumber);
  });
  if (dataRowNumbers.length === 0 && rowsWithoutSerial.length === 0) {
    throw new WorkbookImportError("No data row was found below the headers.");
  }

  const rows = dataRowNumbers.map((dataRowNumber) => {
    const dataRow = worksheet.getRow(dataRowNumber);

    function rawValue(field: FieldName): unknown {
      const columnNumber = fieldColumns.get(field);
      return columnNumber === undefined
        ? undefined
        : dataRow.getCell(columnNumber).value;
    }

    function cellText(field: FieldName) {
      const columnNumber = fieldColumns.get(field);
      return columnNumber === undefined
        ? ""
        : dataRow.getCell(columnNumber).text.trim();
    }

    function requiredText(field: FieldName, label: string) {
      const value = cellText(field);
      if (!value) {
        throw new WorkbookImportError(`Enter a value for ${label}.`);
      }
      return value;
    }

    function optionalDateValue(value: unknown, text: string, label: string) {
      if (value === null || value === undefined || value === "") {
        return null;
      }
      if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
          throw new WorkbookImportError(`Enter a valid date for ${label}.`);
        }
        return value.toISOString();
      }
      if (typeof value === "number") {
        return parseDate(value, label).toISOString();
      }
      return text || null;
    }

    function optionalDateText(field: FieldName, label: string) {
      return optionalDateValue(rawValue(field), cellText(field), label);
    }

    try {
      const sponsors: ParsedMasterlist2022Row["sponsors"] = [];
      for (const group of sponsorColumnGroups) {
        const sponsorValue = dataRow.getCell(group.sponsor).text;
        const deploymentDateCell = group.deploymentDate
          ? dataRow.getCell(group.deploymentDate)
          : undefined;
        const deploymentDate = optionalDateValue(
          deploymentDateCell?.value,
          deploymentDateCell?.text.trim() ?? "",
          "DEPLOYMENT DATE",
        );
        const replacementFor = group.replacementFor
          ? dataRow.getCell(group.replacementFor).text.trim() || null
          : null;
        const dateOfReturnCell = group.dateOfReturn
          ? dataRow.getCell(group.dateOfReturn)
          : undefined;
        const dateOfReturn = optionalDateValue(
          dateOfReturnCell?.value,
          dateOfReturnCell?.text.trim() ?? "",
          "DATE OF RETURN",
        );
        const replaceBy = group.replaceBy
          ? dataRow.getCell(group.replaceBy).text.trim() || null
          : null;
        const reasonOfReturn = group.reasonOfReturn
          ? dataRow.getCell(group.reasonOfReturn).text.trim() || null
          : null;

        const hasSponsorDetails = Boolean(
          deploymentDate ||
            replacementFor ||
            dateOfReturn ||
            replaceBy ||
            reasonOfReturn,
        );
        if (sponsorValue.trim() || hasSponsorDetails) {
          sponsors.push({
            ...(sponsorValue.trim()
              ? splitSponsorDetails(sponsorValue)
              : { name_of_sponsor: "", sponsor_contact_num: null }),
            deployment_date: deploymentDate,
            replacement_for: replacementFor,
            date_of_return: dateOfReturn,
            replace_by: replaceBy,
            reason_of_return: reasonOfReturn,
          });
        }
      }

      return {
        record: {
          sn: requiredText("sn", "S/N"),
          agent_code: cellText("agent_code") || null,
          employee_code: cellText("employee_code") || null,
          name_of_housemaid: requiredText("name_of_housemaid", "NAME OF HOUSEMAID"),
          nationality: cellText("nationality") || null,
          passport_num: cellText("passport_num") || null,
          passport_expiry: optionalDateText("passport_expiry", "PASSPORT EXPIRY"),
          date_of_birth: optionalDateText("date_of_birth", "DATE OF BIRTH"),
          age: cellText("age") || null,
          experience_status: parseOptionalExperienceStatus(
            cellText("experience_status"),
          ),
          date_of_arrival: optionalDateText("date_of_arrival", "DATE OF ARRIVAL"),
          joining_date: optionalDateText("joining_date", "JOINING DATE"),
          maid_status: cellText("maid_status") || null,
          curr_visa_status: cellText("curr_visa_status") || null,
          date_of_visa_expiry: optionalDateText(
            "date_of_visa_expiry",
            "DATE OF VISA EXPIRY",
          ),
          remaining_days: cellText("remaining_days") || null,
          passport_handover: cellText("passport_handover") || null,
          package_details: cellText("package_details") || null,
          marketing: cellText("marketing") || null,
          contract_status: cellText("contract_status") || null,
          housemaid_status: cellText("housemaid_status") || null,
        },
        sponsors,
      };
    } catch (error) {
      if (error instanceof WorkbookImportError) {
        throw new WorkbookImportError(`Excel row ${dataRowNumber}: ${error.message}`);
      }
      throw error;
    }
  });
  rows.sort((a, b) =>
    serialNumberCollator.compare(a.record.sn, b.record.sn),
  );
  return { rows, rowsWithoutSerial };
}
