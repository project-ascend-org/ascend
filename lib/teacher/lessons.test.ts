import { describe, expect, it } from "vitest";
import { defaultSubjectId, nextLessonId, type LessonRun } from "./lessons";

function run(lessonId: string, state: Partial<LessonRun> = {}): LessonRun {
  return {
    lessonId,
    isActive: false,
    startedAt: null,
    endedAt: null,
    skippedAt: null,
    ...state,
  };
}

describe("nextLessonId", () => {
  it("picks the earliest lesson not started or skipped, even after a later one ran", () => {
    const lessons = ["a", "b", "c", "d"];
    const runs = [
      run("a", { startedAt: "2026-12-01T02:00:00Z" }),
      run("b", { skippedAt: "2026-12-02T02:00:00Z" }),
      run("d", { isActive: true, startedAt: "2026-12-03T02:00:00Z" }),
    ];

    expect(nextLessonId(lessons, runs)).toBe("c");
    expect(
      nextLessonId(lessons, [
        ...runs,
        run("c", { startedAt: "2026-12-04T02:00:00Z" }),
      ]),
    ).toBeNull();
  });
});

describe("defaultSubjectId", () => {
  const subjects = [
    { id: "maths", lessonIds: ["m1", "m2"] },
    { id: "science", lessonIds: ["s1", "s2"] },
  ];

  it("opens the running lesson's subject, then the most recent, then the first", () => {
    const earlier = run("m1", {
      startedAt: "2026-12-01T02:00:00Z",
      endedAt: "2026-12-01T03:00:00Z",
    });
    const later = run("s1", {
      startedAt: "2026-12-02T02:00:00Z",
      endedAt: "2026-12-02T03:00:00Z",
    });
    const running = run("m2", {
      isActive: true,
      startedAt: "2026-11-30T02:00:00Z",
    });

    expect(defaultSubjectId(subjects, [later, running])).toBe("maths");
    expect(defaultSubjectId(subjects, [earlier, later])).toBe("science");
    expect(defaultSubjectId(subjects, [])).toBe("maths");
  });
});
