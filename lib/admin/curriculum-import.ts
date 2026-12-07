import { parseCsv } from "./csv";
import {
  maxListItems,
  maxNameLength,
  maxTextLength,
  readList,
  sameName,
} from "./curriculum";

// Reading a curriculum CSV file and working out what importing it changes.
// One row is one objective. Subject, module and lesson cells repeat on each
// of their rows, and row order sets the order of everything.

export const requiredCurriculumColumns = [
  "subject",
  "grade",
  "module",
  "lesson",
  "objective",
  "statement",
  "success_criteria",
] as const;

export const curriculumColumns = [
  "subject",
  "grade",
  "module",
  "module_description",
  "lesson",
  "lesson_description",
  "objective",
  "statement",
  "success_criteria",
  "common_mistakes",
  "question",
  "marking_guide",
  "wrap_up",
] as const;

type Column = (typeof curriculumColumns)[number];

export const maxCurriculumRows = 10000;

export type CurriculumProblem =
  | "unclosedQuote"
  | "missingColumn"
  | "unknownColumn"
  | "duplicateColumn"
  | "noRows"
  | "tooManyRows"
  | "extraCells"
  | "emptyCell"
  | "grade"
  | "tooLong"
  | "tooManyItems"
  | "wrapUp"
  | "twoWrapUps"
  | "wrapUpNotLast"
  | "lessonRowsApart"
  | "duplicateObjective"
  | "moduleDescriptionDiffers"
  | "lessonDescriptionDiffers"
  | "duplicateLesson"
  | "outsideScope";

export type CurriculumMistake = {
  line: number;
  problem: CurriculumProblem;
  value?: string;
};

export type ImportedObjective = {
  line: number;
  name: string;
  statement: string;
  successCriteria: string[];
  commonMistakes: string[];
  question: string | null;
  markingGuide: string | null;
  isWrapUp: boolean;
};

export type ImportedLesson = {
  line: number;
  name: string;
  description: string | null;
  objectives: ImportedObjective[];
};

export type ImportedModule = {
  line: number;
  grade: number;
  name: string;
  description: string | null;
  lessons: ImportedLesson[];
};

export type ImportedSubject = {
  line: number;
  name: string;
  modules: ImportedModule[];
};

const yes = ["yes", "y", "true", "1", "x"];
const no = ["", "no", "n", "false", "0"];

function key(...parts: (string | number)[]) {
  return parts
    .map((part) => String(part).trim().replace(/\s+/g, " ").toLowerCase())
    .join("\u0000");
}

// Reads the file into subjects, modules, lessons and objectives. Returns
// every mistake with its line instead when there are any.
export function readCurriculumFile(
  text: string,
): { subjects: ImportedSubject[] } | { mistakes: CurriculumMistake[] } {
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
  const mistakes: CurriculumMistake[] = [];
  columns.forEach((column, index) => {
    if (column === "") return;
    if (!curriculumColumns.includes(column as Column)) {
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
  for (const column of requiredCurriculumColumns) {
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
  if (records.length > maxCurriculumRows) {
    return {
      mistakes: [
        { line: records[maxCurriculumRows].line, problem: "tooManyRows" },
      ],
    };
  }

  const subjects = new Map<string, ImportedSubject>();
  const modules = new Map<string, ImportedModule>();
  const lessons = new Map<string, ImportedLesson>();
  let lastLessonKey = "";
  const splitLessons = new Set<string>();

  for (const { line, cells } of records) {
    const problem = (problem: CurriculumProblem, value?: string) =>
      mistakes.push({ line, problem, ...(value && { value }) });
    const cell = (column: Column) => {
      const index = columns.indexOf(column);
      return index === -1 ? "" : (cells[index] ?? "").trim();
    };
    const before = mistakes.length;

    if (cells.slice(columns.length).some((value) => value.trim() !== "")) {
      problem("extraCells");
    }
    for (const column of requiredCurriculumColumns) {
      if (cell(column) === "") problem("emptyCell", column);
    }
    const grade = Number(cell("grade"));
    if (
      cell("grade") !== "" &&
      !(Number.isInteger(grade) && grade >= 7 && grade <= 12)
    ) {
      problem("grade", cell("grade"));
    }
    for (const column of [
      "subject",
      "module",
      "lesson",
      "objective",
    ] as const) {
      if (cell(column).length > maxNameLength) problem("tooLong", column);
    }
    for (const column of [
      "module_description",
      "lesson_description",
      "statement",
      "question",
      "marking_guide",
    ] as const) {
      if (cell(column).length > maxTextLength) problem("tooLong", column);
    }
    const successCriteria = readList(cell("success_criteria"));
    const commonMistakes = readList(cell("common_mistakes"));
    for (const [column, items] of [
      ["success_criteria", successCriteria],
      ["common_mistakes", commonMistakes],
    ] as const) {
      if (items.length > maxListItems) problem("tooManyItems", column);
      if (items.some((item) => item.length > maxTextLength)) {
        problem("tooLong", column);
      }
    }
    const wrapUp = cell("wrap_up").toLowerCase();
    if (![...yes, ...no].includes(wrapUp)) problem("wrapUp", cell("wrap_up"));
    if (mistakes.length > before) continue;

    const subjectKey = key(cell("subject"));
    const moduleKey = key(subjectKey, grade, cell("module"));
    const lessonKey = key(moduleKey, cell("lesson"));

    let subject = subjects.get(subjectKey);
    if (!subject) {
      subject = { line, name: cell("subject"), modules: [] };
      subjects.set(subjectKey, subject);
    }

    let mod = modules.get(moduleKey);
    if (!mod) {
      mod = {
        line,
        grade,
        name: cell("module"),
        description: null,
        lessons: [],
      };
      modules.set(moduleKey, mod);
      subject.modules.push(mod);
    }
    const moduleDescription = cell("module_description") || null;
    if (moduleDescription) {
      if (!mod.description) mod.description = moduleDescription;
      else if (mod.description !== moduleDescription) {
        problem("moduleDescriptionDiffers", mod.name);
      }
    }

    let lesson = lessons.get(lessonKey);
    if (!lesson) {
      lesson = {
        line,
        name: cell("lesson"),
        description: null,
        objectives: [],
      };
      lessons.set(lessonKey, lesson);
      mod.lessons.push(lesson);
    } else if (lessonKey !== lastLessonKey && !splitLessons.has(lessonKey)) {
      splitLessons.add(lessonKey);
      problem("lessonRowsApart", lesson.name);
    }
    lastLessonKey = lessonKey;
    const lessonDescription = cell("lesson_description") || null;
    if (lessonDescription) {
      if (!lesson.description) lesson.description = lessonDescription;
      else if (lesson.description !== lessonDescription) {
        problem("lessonDescriptionDiffers", lesson.name);
      }
    }

    if (
      lesson.objectives.some(({ name }) => sameName(name, cell("objective")))
    ) {
      problem("duplicateObjective", cell("objective"));
    }
    lesson.objectives.push({
      line,
      name: cell("objective"),
      statement: cell("statement"),
      successCriteria,
      commonMistakes,
      question: cell("question") || null,
      markingGuide: cell("marking_guide") || null,
      isWrapUp: yes.includes(wrapUp),
    });
  }

  // A lesson's wrap-up is optional, but there is at most one and it is last.
  for (const lesson of lessons.values()) {
    const wrapUps = lesson.objectives.filter(({ isWrapUp }) => isWrapUp);
    if (wrapUps.length > 1) {
      mistakes.push({
        line: wrapUps[1].line,
        problem: "twoWrapUps",
        value: lesson.name,
      });
    } else if (
      wrapUps.length === 1 &&
      lesson.objectives.at(-1) !== wrapUps[0]
    ) {
      mistakes.push({
        line: wrapUps[0].line,
        problem: "wrapUpNotLast",
        value: lesson.name,
      });
    }
  }

  if (mistakes.length > 0) {
    return { mistakes: mistakes.sort((a, b) => a.line - b.line) };
  }
  return { subjects: [...subjects.values()] };
}

// The curriculum already in Ascend, with English text.

export type ExistingObjective = {
  id: string;
  name: string;
  position: number;
  isWrapUp: boolean;
  statement: string;
  successCriteria: string[];
  commonMistakes: string[];
  question: string | null;
  markingGuide: string | null;
};

export type ExistingLesson = {
  id: string;
  name: string;
  description: string | null;
  position: number;
  objectives: ExistingObjective[];
};

export type ExistingModule = {
  id: string;
  grade: number;
  name: string;
  description: string | null;
  position: number;
  lessons: ExistingLesson[];
};

export type ExistingSubject = {
  id: string;
  name: string;
  position: number;
  modules: ExistingModule[];
};

export type ImportMode = "add" | "replace";

export type ImportScope =
  | { kind: "all" }
  | { kind: "subject"; id: string }
  | { kind: "module"; id: string };

// What the import writes, in the shape apply_curriculum_import takes.
export type CurriculumChanges = {
  subjects: { subject_id: string; position: number; name: string }[];
  modules: {
    module_id: string;
    subject_id: string;
    grade: number;
    position: number;
    name: string;
    description: string | null;
  }[];
  lessons: {
    lesson_id: string;
    module_id: string;
    position: number;
    name: string;
    description: string | null;
  }[];
  objectives: {
    objective_id: string;
    lesson_id: string;
    position: number;
    is_wrap_up: boolean;
    name: string;
    statement: string;
    success_criteria: string[];
    common_mistakes: string[];
    question: string | null;
    marking_guide: string | null;
  }[];
  removed: {
    subjects: string[];
    modules: string[];
    lessons: string[];
    objectives: string[];
  };
};

export type LessonRef = {
  subject: string;
  grade: number;
  module: string;
  lesson: string;
};

export type ImportPreview = {
  added: LessonRef[];
  updated: LessonRef[];
  unchanged: number;
  removed: LessonRef[];
};

function sameList(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function lessonChanged(imported: ImportedLesson, existing: ExistingLesson) {
  const objectives = [...existing.objectives].sort(
    (a, b) => a.position - b.position,
  );
  return (
    imported.name !== existing.name ||
    imported.description !== existing.description ||
    imported.objectives.length !== objectives.length ||
    imported.objectives.some((objective, index) => {
      const old = objectives[index];
      return (
        objective.name !== old.name ||
        objective.statement !== old.statement ||
        !sameList(objective.successCriteria, old.successCriteria) ||
        !sameList(objective.commonMistakes, old.commonMistakes) ||
        objective.question !== old.question ||
        objective.markingGuide !== old.markingGuide ||
        objective.isWrapUp !== old.isWrapUp
      );
    })
  );
}

function nextPosition(items: readonly { position: number }[]) {
  return Math.max(0, ...items.map(({ position }) => position)) + 1;
}

// Works out the changes an import makes.
//
// Add puts the file's lessons into the curriculum, creating any subject or
// module that's missing, and refuses lessons that already exist.
//
// Replace makes the chosen scope (everything, one subject or one module)
// match the file. Items are matched by English name, so a matched lesson
// keeps its id, and with it the classes it's switched on for and students'
// progress. Anything in the scope that isn't in the file is removed.
export function planImport(
  existing: readonly ExistingSubject[],
  imported: readonly ImportedSubject[],
  {
    mode,
    scope,
    newId,
  }: { mode: ImportMode; scope: ImportScope; newId: () => string },
):
  | { changes: CurriculumChanges; preview: ImportPreview }
  | { mistakes: CurriculumMistake[] } {
  const changes: CurriculumChanges = {
    subjects: [],
    modules: [],
    lessons: [],
    objectives: [],
    removed: { subjects: [], modules: [], lessons: [], objectives: [] },
  };
  const preview: ImportPreview = {
    added: [],
    updated: [],
    unchanged: 0,
    removed: [],
  };
  const mistakes: CurriculumMistake[] = [];

  const ref = (
    subject: string,
    mod: { grade: number; name: string },
    lesson: string,
  ) => ({
    subject,
    grade: mod.grade,
    module: mod.name,
    lesson,
  });

  function writeObjectives(
    objectives: readonly ImportedObjective[],
    lessonId: string,
    previous: readonly ExistingObjective[],
  ) {
    objectives.forEach((objective, index) => {
      const match = previous.find(({ name }) => sameName(name, objective.name));
      changes.objectives.push({
        objective_id: match?.id ?? newId(),
        lesson_id: lessonId,
        position: index + 1,
        is_wrap_up: objective.isWrapUp,
        name: objective.name,
        statement: objective.statement,
        success_criteria: objective.successCriteria,
        common_mistakes: objective.commonMistakes,
        question: objective.question,
        marking_guide: objective.markingGuide,
      });
    });
    for (const old of previous) {
      if (!objectives.some(({ name }) => sameName(name, old.name))) {
        changes.removed.objectives.push(old.id);
      }
    }
  }

  function removeModule(subject: string, mod: ExistingModule) {
    changes.removed.modules.push(mod.id);
    for (const lesson of mod.lessons) {
      preview.removed.push(ref(subject, mod, lesson.name));
    }
  }

  if (mode === "add") {
    let subjectPosition = nextPosition(existing);
    for (const subject of imported) {
      const oldSubject = existing.find(({ name }) =>
        sameName(name, subject.name),
      );
      const subjectId = oldSubject?.id ?? newId();
      if (!oldSubject) {
        changes.subjects.push({
          subject_id: subjectId,
          position: subjectPosition++,
          name: subject.name,
        });
      }
      const oldModules = oldSubject?.modules ?? [];
      const modulePositions = new Map<number, number>();

      for (const mod of subject.modules) {
        const oldModule = oldModules.find(
          ({ grade, name }) => grade === mod.grade && sameName(name, mod.name),
        );
        const moduleId = oldModule?.id ?? newId();
        if (!oldModule) {
          const position =
            modulePositions.get(mod.grade) ??
            nextPosition(oldModules.filter(({ grade }) => grade === mod.grade));
          modulePositions.set(mod.grade, position + 1);
          changes.modules.push({
            module_id: moduleId,
            subject_id: subjectId,
            grade: mod.grade,
            position,
            name: mod.name,
            description: mod.description,
          });
        }
        let lessonPosition = nextPosition(oldModule?.lessons ?? []);

        for (const lesson of mod.lessons) {
          if (
            oldModule?.lessons.some(({ name }) => sameName(name, lesson.name))
          ) {
            mistakes.push({
              line: lesson.line,
              problem: "duplicateLesson",
              value: lesson.name,
            });
            continue;
          }
          const lessonId = newId();
          changes.lessons.push({
            lesson_id: lessonId,
            module_id: moduleId,
            position: lessonPosition++,
            name: lesson.name,
            description: lesson.description,
          });
          writeObjectives(lesson.objectives, lessonId, []);
          preview.added.push(ref(subject.name, mod, lesson.name));
        }
      }
    }
    return mistakes.length > 0 ? { mistakes } : { changes, preview };
  }

  // Replace: find what the scope covers and refuse rows outside it.
  const scopeSubject =
    scope.kind === "subject"
      ? existing.find(({ id }) => id === scope.id)
      : scope.kind === "module"
        ? existing.find(({ modules }) =>
            modules.some(({ id }) => id === scope.id),
          )
        : undefined;
  const scopeModule =
    scope.kind === "module"
      ? scopeSubject?.modules.find(({ id }) => id === scope.id)
      : undefined;
  if (scope.kind !== "all" && !scopeSubject) {
    throw new Error("The import scope no longer exists.");
  }

  for (const subject of imported) {
    if (scopeSubject && !sameName(subject.name, scopeSubject.name)) {
      mistakes.push({
        line: subject.line,
        problem: "outsideScope",
        value: subject.name,
      });
      continue;
    }
    for (const mod of subject.modules) {
      if (
        scopeModule &&
        !(
          mod.grade === scopeModule.grade &&
          sameName(mod.name, scopeModule.name)
        )
      ) {
        mistakes.push({
          line: mod.line,
          problem: "outsideScope",
          value: mod.name,
        });
      }
    }
  }
  if (mistakes.length > 0) return { mistakes };

  function writeLessons(
    subjectName: string,
    mod: ImportedModule,
    moduleId: string,
    previous: readonly ExistingLesson[],
  ) {
    mod.lessons.forEach((lesson, index) => {
      const match = previous.find(({ name }) => sameName(name, lesson.name));
      const lessonId = match?.id ?? newId();
      changes.lessons.push({
        lesson_id: lessonId,
        module_id: moduleId,
        position: index + 1,
        name: lesson.name,
        description: lesson.description,
      });
      writeObjectives(lesson.objectives, lessonId, match?.objectives ?? []);
      if (!match) preview.added.push(ref(subjectName, mod, lesson.name));
      else if (lessonChanged(lesson, match)) {
        preview.updated.push(ref(subjectName, mod, lesson.name));
      } else preview.unchanged++;
    });
    for (const old of previous) {
      if (!mod.lessons.some(({ name }) => sameName(name, old.name))) {
        changes.removed.lessons.push(old.id);
        preview.removed.push(ref(subjectName, mod, old.name));
      }
    }
  }

  function writeModules(
    subject: ImportedSubject,
    subjectId: string,
    previous: readonly ExistingModule[],
  ) {
    const positions = new Map<number, number>();
    for (const mod of subject.modules) {
      const match = previous.find(
        ({ grade, name }) => grade === mod.grade && sameName(name, mod.name),
      );
      const position = positions.get(mod.grade) ?? 1;
      positions.set(mod.grade, position + 1);
      const moduleId = match?.id ?? newId();
      changes.modules.push({
        module_id: moduleId,
        subject_id: subjectId,
        grade: mod.grade,
        position,
        name: mod.name,
        description: mod.description,
      });
      writeLessons(subject.name, mod, moduleId, match?.lessons ?? []);
    }
    for (const old of previous) {
      const kept = subject.modules.some(
        ({ grade, name }) => grade === old.grade && sameName(name, old.name),
      );
      if (!kept) removeModule(subject.name, old);
    }
  }

  if (scope.kind === "module" && scopeSubject && scopeModule) {
    const mod = imported[0]?.modules[0];
    if (mod) {
      changes.modules.push({
        module_id: scopeModule.id,
        subject_id: scopeSubject.id,
        grade: scopeModule.grade,
        position: scopeModule.position,
        name: mod.name,
        description: mod.description,
      });
      writeLessons(scopeSubject.name, mod, scopeModule.id, scopeModule.lessons);
    }
  } else if (scope.kind === "subject" && scopeSubject) {
    const subject = imported[0];
    if (subject) {
      changes.subjects.push({
        subject_id: scopeSubject.id,
        position: scopeSubject.position,
        name: subject.name,
      });
      writeModules(subject, scopeSubject.id, scopeSubject.modules);
    }
  } else {
    imported.forEach((subject, index) => {
      const match = existing.find(({ name }) => sameName(name, subject.name));
      const subjectId = match?.id ?? newId();
      changes.subjects.push({
        subject_id: subjectId,
        position: index + 1,
        name: subject.name,
      });
      writeModules(subject, subjectId, match?.modules ?? []);
    });
    for (const old of existing) {
      if (!imported.some(({ name }) => sameName(name, old.name))) {
        changes.removed.subjects.push(old.id);
        for (const mod of old.modules) removeModule(old.name, mod);
      }
    }
  }

  return { changes, preview };
}
