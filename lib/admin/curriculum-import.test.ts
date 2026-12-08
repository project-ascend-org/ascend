import { describe, expect, it } from "vitest";
import {
  curriculumColumns,
  planImport,
  readCurriculumFile,
  type ExistingSubject,
  type ImportedSubject,
} from "./curriculum-import";
import template from "./curriculum-template.csv?raw";

type Row = Partial<Record<(typeof curriculumColumns)[number], string>>;

function csv(rows: Row[]) {
  const quote = (cell: string) =>
    /[",\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
  return [
    curriculumColumns.join(","),
    ...rows.map((row) =>
      curriculumColumns.map((column) => quote(row[column] ?? "")).join(","),
    ),
  ].join("\n");
}

function row(lesson: string, objective: string, extra: Row = {}): Row {
  return {
    subject: "Science",
    grade: "7",
    module: "Forces",
    lesson,
    objective,
    statement: `${objective} statement`,
    success_criteria: "First",
    ...extra,
  };
}

function read(rows: Row[]) {
  const result = readCurriculumFile(csv(rows));
  if ("mistakes" in result) throw new Error(JSON.stringify(result.mistakes));
  return result.subjects;
}

describe("readCurriculumFile", () => {
  it("reads the template into one lesson with its objectives and lists", () => {
    const result = readCurriculumFile(template);
    expect(result).not.toHaveProperty("mistakes");
    const [subject] = "subjects" in result ? result.subjects : [];
    expect(subject.name).toBe("Wellbeing");
    expect(subject.modules).toHaveLength(1);
    expect(subject.modules[0].grade).toBe(7);
    const [lesson] = subject.modules[0].lessons;
    expect(lesson.name).toBe("Breathing and stress");
    expect(lesson.objectives.map(({ isWrapUp }) => isWrapUp)).toEqual([
      false,
      false,
      false,
      true,
    ]);
    expect(lesson.objectives[0].successCriteria).toHaveLength(4);
    expect(lesson.objectives[0].commonMistakes).toHaveLength(3);
  });

  it("refuses a file without a required column", () => {
    const text = "subject,grade,module,lesson,objective,statement\nA,7,B,C,D,E";
    expect(readCurriculumFile(text)).toEqual({
      mistakes: [
        { line: 1, problem: "missingColumn", value: "success_criteria" },
      ],
    });
  });

  it("reports each mistake with its line", () => {
    const result = readCurriculumFile(
      csv([
        row("Pushes", "One", { grade: "13" }),
        row("Pushes", "Two", { statement: "", wrap_up: "maybe" }),
        row("Pulls", "One", { wrap_up: "yes", lesson_description: "A" }),
        row("Pulls", "Two", { lesson_description: "B" }),
        row("Springs", "One"),
        row("Pulls", "Three"),
      ]),
    );
    expect(result).toEqual({
      mistakes: [
        { line: 2, problem: "grade", value: "13" },
        { line: 3, problem: "emptyCell", value: "statement" },
        { line: 3, problem: "wrapUp", value: "maybe" },
        { line: 4, problem: "wrapUpNotLast", value: "Pulls" },
        { line: 5, problem: "lessonDescriptionDiffers", value: "Pulls" },
        { line: 7, problem: "lessonRowsApart", value: "Pulls" },
      ],
    });
  });

  it("allows at most one wrap-up per lesson", () => {
    const result = readCurriculumFile(
      csv([
        row("Pushes", "One", { wrap_up: "yes" }),
        row("Pushes", "Two", { wrap_up: "yes" }),
      ]),
    );
    expect(result).toEqual({
      mistakes: [{ line: 3, problem: "twoWrapUps", value: "Pushes" }],
    });
  });
});

// One existing subject, Science, with grade 7 module Forces holding the
// lessons Pushes (objectives One and Two) and Pulls, and module Energy.
function existing(): ExistingSubject[] {
  const objective = (id: string, name: string, position: number) => ({
    id,
    name,
    position,
    isWrapUp: false,
    statement: `${name} statement`,
    successCriteria: ["First"],
    commonMistakes: [],
    question: null,
    markingGuide: null,
  });
  return [
    {
      id: "science",
      name: "Science",
      position: 1,
      modules: [
        {
          id: "forces",
          grade: 7,
          name: "Forces",
          description: null,
          position: 1,
          lessons: [
            {
              id: "pushes",
              name: "Pushes",
              description: null,
              position: 1,
              objectives: [
                objective("pushes-one", "One", 1),
                objective("pushes-two", "Two", 2),
              ],
            },
            {
              id: "pulls",
              name: "Pulls",
              description: null,
              position: 2,
              objectives: [objective("pulls-one", "One", 1)],
            },
          ],
        },
        {
          id: "energy",
          grade: 7,
          name: "Energy",
          description: null,
          position: 2,
          lessons: [
            {
              id: "heat",
              name: "Heat",
              description: null,
              position: 1,
              objectives: [objective("heat-one", "One", 1)],
            },
          ],
        },
      ],
    },
  ];
}

function ids() {
  let next = 0;
  return () => `new-${++next}`;
}

function plan(
  imported: ImportedSubject[],
  options: Pick<Parameters<typeof planImport>[2], "mode" | "scope">,
) {
  const result = planImport(existing(), imported, { ...options, newId: ids() });
  if ("mistakes" in result) throw new Error(JSON.stringify(result.mistakes));
  return result;
}

describe("planImport: add", () => {
  it("creates a missing subject and module and puts new lessons after existing ones", () => {
    const { changes, preview } = plan(
      read([
        row("Springs", "One"),
        row("Water", "One", { subject: "Health", module: "Hygiene" }),
      ]),
      { mode: "add", scope: { kind: "all" } },
    );

    expect(changes.subjects).toEqual([
      { subject_id: "new-3", position: 2, name: "Health" },
    ]);
    expect(changes.modules).toMatchObject([
      { module_id: "new-4", subject_id: "new-3", grade: 7, position: 1 },
    ]);
    expect(changes.lessons).toMatchObject([
      { lesson_id: "new-1", module_id: "forces", position: 3, name: "Springs" },
      { lesson_id: "new-5", module_id: "new-4", position: 1, name: "Water" },
    ]);
    expect(changes.removed).toEqual({
      subjects: [],
      modules: [],
      lessons: [],
      objectives: [],
    });
    expect(preview.added.map(({ lesson }) => lesson)).toEqual([
      "Springs",
      "Water",
    ]);
  });

  it("refuses lessons that already exist in their module", () => {
    const result = planImport(
      existing(),
      read([row("Springs", "One"), row("pulls", "One")]),
      { mode: "add", scope: { kind: "all" }, newId: ids() },
    );
    expect(result).toEqual({
      mistakes: [{ line: 3, problem: "duplicateLesson", value: "pulls" }],
    });
  });
});

describe("planImport: replace", () => {
  it("keeps matched ids, takes the file's order and removes what the file leaves out", () => {
    const { changes, preview } = plan(
      read([
        row("Springs", "One"),
        row("Pushes", "Two", { statement: "Changed" }),
        row("Pushes", "Three"),
      ]),
      { mode: "replace", scope: { kind: "module", id: "forces" } },
    );

    expect(changes.lessons).toMatchObject([
      { lesson_id: "new-1", position: 1, name: "Springs" },
      { lesson_id: "pushes", position: 2, name: "Pushes" },
    ]);
    expect(changes.objectives).toMatchObject([
      { objective_id: "new-2", lesson_id: "new-1", position: 1 },
      { objective_id: "pushes-two", position: 1, statement: "Changed" },
      { objective_id: "new-3", lesson_id: "pushes", position: 2 },
    ]);
    expect(changes.removed).toEqual({
      subjects: [],
      modules: [],
      lessons: ["pulls"],
      objectives: ["pushes-one"],
    });
    expect(changes.modules).toMatchObject([
      { module_id: "forces", position: 1 },
    ]);
    expect(preview.added.map(({ lesson }) => lesson)).toEqual(["Springs"]);
    expect(preview.updated.map(({ lesson }) => lesson)).toEqual(["Pushes"]);
    expect(preview.removed.map(({ lesson }) => lesson)).toEqual(["Pulls"]);
  });

  it("removes modules and subjects outside the file only within the scope", () => {
    const subjectScope = plan(
      read([row("Pushes", "One"), row("Pushes", "Two")]),
      {
        mode: "replace",
        scope: { kind: "subject", id: "science" },
      },
    );
    expect(subjectScope.changes.removed).toEqual({
      subjects: [],
      modules: ["energy"],
      lessons: ["pulls"],
      objectives: [],
    });
    expect(subjectScope.preview.unchanged).toBe(1);

    const everything = plan(
      read([row("Water", "One", { subject: "Health", module: "Hygiene" })]),
      { mode: "replace", scope: { kind: "all" } },
    );
    expect(everything.changes.removed.subjects).toEqual(["science"]);
    expect(everything.preview.removed.map(({ lesson }) => lesson)).toEqual([
      "Pushes",
      "Pulls",
      "Heat",
    ]);
  });

  it("refuses rows outside the chosen subject or module", () => {
    const rows = read([
      row("Pushes", "One"),
      row("Heat", "One", { module: "Energy" }),
      row("Water", "One", { subject: "Health" }),
    ]);
    expect(
      planImport(existing(), rows, {
        mode: "replace",
        scope: { kind: "module", id: "forces" },
        newId: ids(),
      }),
    ).toEqual({
      mistakes: [
        { line: 3, problem: "outsideScope", value: "Energy" },
        { line: 4, problem: "outsideScope", value: "Health" },
      ],
    });
  });
});
