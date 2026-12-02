import { describe, expect, it } from "vitest";
import { checkImportRows, readImportFile, type ImportClass } from "./import";

const header = "username,full_name,role,password,school,class,language";

const classes: ImportClass[] = [
  {
    classId: "class-7a",
    className: "Grade 7A",
    schoolName: "Riverside School",
  },
  {
    classId: "class-8a",
    className: "Grade 8A",
    schoolName: "Riverside School",
  },
  {
    classId: "class-8a-2",
    className: "Grade 8A",
    schoolName: "Riverside School",
  },
];

function importFile(text: string) {
  const read = readImportFile(text);
  if ("mistakes" in read) return read;
  return checkImportRows(read.rows, {
    takenUsernames: new Set(["taken.user"]),
    classes,
  });
}

describe("account import", () => {
  it("reads quoted names with commas from an Excel CSV UTF-8 file", () => {
    const file = `\uFEFF${header}\r\nsokha.chan,"Chan, Sokha",student,Sokha2026!,riverside school,grade 7a,\r\n`;

    expect(importFile(file)).toEqual({
      accounts: [
        {
          line: 2,
          username: "sokha.chan",
          fullName: "Chan, Sokha",
          role: "student",
          password: "Sokha2026!",
          languageId: "km",
          classId: "class-7a",
        },
      ],
    });
  });

  it("reports every mistake with its line number", () => {
    const file = [
      header,
      "Bad Name,Sokha,student,Sokha2026!,Riverside School,Grade 7A,km",
      "dara.kim,Dara,teacher,short,Riverside School,Grade 7A,fr",
      "dara.kim,Dara,principal,Dara2026!,Other School,Grade 7A,en",
      "taken.user,,student,Taken2026!,Riverside School,Grade 9A,km",
      "lina.sok,Lina,student,Lina2026!,Riverside School,Grade 8A,km",
      "chan,Chan,Sokha,student,Chan2026!,Riverside School,Grade 7A,km",
    ].join("\n");

    expect(importFile(file)).toEqual({
      mistakes: [
        { line: 2, problem: "username", value: "Bad Name" },
        { line: 3, problem: "password" },
        { line: 3, problem: "language", value: "fr" },
        { line: 4, problem: "duplicateUsername", value: "dara.kim" },
        { line: 4, problem: "role", value: "principal" },
        { line: 4, problem: "schoolNotFound", value: "Other School" },
        { line: 5, problem: "emptyCell", value: "full_name" },
        { line: 5, problem: "usernameTaken", value: "taken.user" },
        { line: 5, problem: "classNotFound", value: "Grade 9A" },
        { line: 6, problem: "classAmbiguous", value: "Grade 8A" },
        { line: 7, problem: "extraCells" },
        { line: 7, problem: "role", value: "Sokha" },
        { line: 7, problem: "language", value: "Grade 7A" },
        { line: 7, problem: "schoolNotFound", value: "Chan2026!" },
      ],
    });
  });
});
