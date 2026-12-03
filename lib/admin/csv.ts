export type CsvRecord = { line: number; cells: string[] };

// Reads CSV text into records, each with the line it starts on. Handles
// quoted cells (with commas, quotes or line breaks inside), Windows line
// endings and the byte order mark Excel adds to "CSV UTF-8" files. A broken
// file gives the line of its unclosed quote instead.
export function parseCsv(
  text: string,
): { records: CsvRecord[] } | { unclosedQuoteLine: number } {
  const input = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const records: CsvRecord[] = [];
  let cells: string[] = [];
  let cell = "";
  let inQuotes = false;
  let line = 1;
  let recordLine = 1;
  let quoteLine = 1;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (inQuotes) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        if (char === "\n") line++;
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
      quoteLine = line;
    } else if (char === ",") {
      cells.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i++;
      cells.push(cell);
      records.push({ line: recordLine, cells });
      cells = [];
      cell = "";
      line++;
      recordLine = line;
    } else {
      cell += char;
    }
  }

  if (inQuotes) return { unclosedQuoteLine: quoteLine };
  if (cell !== "" || cells.length > 0) {
    cells.push(cell);
    records.push({ line: recordLine, cells });
  }
  return { records };
}
