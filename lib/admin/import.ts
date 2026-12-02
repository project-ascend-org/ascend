import { newPasswordSchema, usernameSchema } from "@/lib/auth/credentials";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { accountRoles, fullNameSchema, type AccountRole } from "./accounts";
import { parseCsv } from "./csv";

export const requiredImportColumns = [
  "username",
  "full_name",
  "role",
  "password",
  "school",
  "class",
] as const;

const importColumns = [...requiredImportColumns, "language"] as const;

type ImportColumn = (typeof importColumns)[number];

export const maxImportRows = 500;

// The file the import page offers to download and fill in.
export const importTemplate = [
  importColumns.join(","),
  "sokha.chan,Sokha Chan,student,Sokha2026!,Example School,Grade 7A,km",
  "dara.kim,Dara Kim,teacher,Dara2026!,Example School,Grade 7A,en",
].join("\r\n");

export type ImportProblem =
  | "unclosedQuote"
  | "missingColumn"
  | "unknownColumn"
  | "duplicateColumn"
  | "noRows"
  | "tooManyRows"
  | "extraCells"
  | "emptyCell"
  | "username"
  | "duplicateUsername"
  | "usernameTaken"
  | "fullName"
  | "role"
  | "password"
  | "language"
  | "schoolNotFound"
  | "classNotFound"
  | "classAmbiguous";

export type ImportMistake = {
  line: number;
  problem: ImportProblem;
  value?: string;
};

export type ImportRow = {
  line: number;
  values: Record<ImportColumn, string>;
  // Cells past the last column, which usually means a name with an unquoted
  // comma has shifted every cell after it.
  extraCells: boolean;
};

export type ImportClass = {
  classId: string;
  className: string;
  schoolName: string;
};

export type ImportAccount = {
  line: number;
  username: string;
  fullName: string;
  role: AccountRole;
  password: string;
  languageId: Locale;
  classId: string;
};

// Reads the file's header and rows. Mistakes here stop the import before any
// row is checked.
export function readImportFile(
  text: string,
): { rows: ImportRow[] } | { mistakes: ImportMistake[] } {
  const parsed = parseCsv(text);
  if ("unclosedQuoteLine" in parsed) {
    return {
      mistakes: [{ line: parsed.unclosedQuoteLine, problem: "unclosedQuote" }],
    };
  }

  const [header, ...records] = parsed.records.filter(({ cells }) =>
    cells.some((cell) => cell.trim() !== ""),
  );
  if (!header) return { mistakes: [{ line: 1, problem: "noRows" }] };

  const columns = header.cells.map((cell) => cell.trim().toLowerCase());
  const mistakes: ImportMistake[] = [];
  columns.forEach((column, index) => {
    // Excel can leave an empty header cell after the last column.
    if (column === "") return;
    if (!importColumns.includes(column as ImportColumn)) {
      mistakes.push({
        line: header.line,
        problem: "unknownColumn",
        value: column,
      });
    } else if (columns.indexOf(column) !== index) {
      mistakes.push({
        line: header.line,
        problem: "duplicateColumn",
        value: column,
      });
    }
  });
  for (const column of requiredImportColumns) {
    if (!columns.includes(column)) {
      mistakes.push({
        line: header.line,
        problem: "missingColumn",
        value: column,
      });
    }
  }
  if (mistakes.length > 0) return { mistakes };

  if (records.length === 0) {
    return { mistakes: [{ line: header.line, problem: "noRows" }] };
  }
  if (records.length > maxImportRows) {
    return {
      mistakes: [{ line: records[maxImportRows].line, problem: "tooManyRows" }],
    };
  }

  return {
    rows: records.map(({ line, cells }) => ({
      line,
      values: Object.fromEntries(
        importColumns.map((column) => {
          const index = columns.indexOf(column);
          return [column, index === -1 ? "" : (cells[index] ?? "")];
        }),
      ) as Record<ImportColumn, string>,
      extraCells: cells
        .slice(columns.length)
        .some((cell) => cell.trim() !== ""),
    })),
  };
}

function sameName(a: string, b: string) {
  const normal = (name: string) =>
    name.trim().replace(/\s+/g, " ").toLowerCase();
  return normal(a) === normal(b);
}

// Checks every row. Returns all mistakes with their lines, or the accounts to
// create when there are none.
export function checkImportRows(
  rows: readonly ImportRow[],
  existing: {
    takenUsernames: ReadonlySet<string>;
    classes: readonly ImportClass[];
  },
): { accounts: ImportAccount[] } | { mistakes: ImportMistake[] } {
  const mistakes: ImportMistake[] = [];
  const accounts: ImportAccount[] = [];
  const seenUsernames = new Set<string>();

  for (const { line, values, extraCells } of rows) {
    const rowMistakes: ImportMistake[] = [];
    const problem = (problem: ImportProblem, value?: string) =>
      rowMistakes.push({ line, problem, ...(value && { value }) });

    if (extraCells) problem("extraCells");
    const filled = (column: ImportColumn) => values[column].trim() !== "";
    for (const column of requiredImportColumns) {
      if (!filled(column)) problem("emptyCell", column);
    }

    const username = usernameSchema.safeParse(values.username);
    if (filled("username")) {
      if (!username.success) {
        problem("username", values.username.trim());
      } else if (seenUsernames.has(username.data)) {
        problem("duplicateUsername", username.data);
      } else if (existing.takenUsernames.has(username.data)) {
        problem("usernameTaken", username.data);
      }
    }
    if (username.success) seenUsernames.add(username.data);

    const fullName = fullNameSchema.safeParse(values.full_name);
    if (filled("full_name") && !fullName.success) problem("fullName");

    const role = values.role.trim().toLowerCase();
    if (filled("role") && !accountRoles.includes(role as AccountRole)) {
      problem("role", values.role.trim());
    }

    // Passwords are taken exactly as written, so a stray space is reported.
    const password = newPasswordSchema.safeParse(values.password);
    if (filled("password") && !password.success) problem("password");

    const language = values.language.trim().toLowerCase() || defaultLocale;
    if (!isLocale(language)) problem("language", values.language.trim());

    const school = values.school.trim();
    const className = values.class.trim();
    const matches = existing.classes.filter(
      (option) =>
        sameName(option.schoolName, school) &&
        sameName(option.className, className),
    );
    if (filled("school") && filled("class")) {
      if (
        !existing.classes.some((option) => sameName(option.schoolName, school))
      ) {
        problem("schoolNotFound", school);
      } else if (matches.length === 0) {
        problem("classNotFound", className);
      } else if (matches.length > 1) {
        problem("classAmbiguous", className);
      }
    }

    if (rowMistakes.length > 0) {
      mistakes.push(...rowMistakes);
    } else {
      accounts.push({
        line,
        username: username.data!,
        fullName: fullName.data!,
        role: role as AccountRole,
        password: password.data!,
        languageId: language as Locale,
        classId: matches[0].classId,
      });
    }
  }

  return mistakes.length > 0 ? { mistakes } : { accounts };
}
