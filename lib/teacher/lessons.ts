// Rules for the teacher area: what state a lesson is in for a class, which
// lesson comes next, which subject to open and which language to show.

// A class's record of one lesson: when it started, ended or was skipped.
export type LessonRun = {
  lessonId: string;
  isActive: boolean;
  startedAt: string | null;
  endedAt: string | null;
  skippedAt: string | null;
};

export type LessonStatus = "active" | "done" | "skipped" | "notStarted";

export function lessonStatus(run: LessonRun | undefined): LessonStatus {
  if (run?.isActive) return "active";
  if (run?.startedAt) return "done";
  if (run?.skippedAt) return "skipped";
  return "notStarted";
}

// The earliest lesson the class hasn't started or skipped. Lessons come in
// curriculum order, so starting a later lesson leaves this one next.
export function nextLessonId(
  lessonIds: readonly string[],
  runs: readonly LessonRun[],
): string | null {
  const byLesson = new Map(runs.map((run) => [run.lessonId, run]));
  return (
    lessonIds.find((id) => lessonStatus(byLesson.get(id)) === "notStarted") ??
    null
  );
}

// The subject to open: the one with the running lesson, then the one the
// class used most recently, then the first.
export function defaultSubjectId(
  subjects: readonly { id: string; lessonIds: readonly string[] }[],
  runs: readonly LessonRun[],
): string | null {
  const subjectOf = new Map(
    subjects.flatMap(({ id, lessonIds }) =>
      lessonIds.map((lessonId) => [lessonId, id] as const),
    ),
  );
  const lastUsed = (run: LessonRun) =>
    run.isActive ? Infinity : Date.parse(run.endedAt ?? run.startedAt ?? "");
  const recent = runs
    .filter((run) => subjectOf.has(run.lessonId) && run.startedAt)
    .sort((a, b) => lastUsed(b) - lastUsed(a))[0];

  return recent
    ? (subjectOf.get(recent.lessonId) ?? null)
    : (subjects[0]?.id ?? null);
}

// A translated row in the given language, falling back to English.
export function inLanguage<Row extends { language_id: string }>(
  rows: readonly Row[],
  language: string,
): Row | undefined {
  return (
    rows.find((row) => row.language_id === language) ??
    rows.find((row) => row.language_id === "en")
  );
}
