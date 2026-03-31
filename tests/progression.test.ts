import { describe, expect, it } from "vitest";
import { recommendProgression } from "../src/lib/progression";

describe("recommendProgression", () => {
  it("increases load after repeated successful sessions", () => {
    const result = recommendProgression(
      {
        id: "bench",
        targetWeight: 40,
        reps: "8-10"
      },
      [
        { plannedExerciseId: "bench", actualWeight: 40, actualReps: "10", rpe: 7 },
        { plannedExerciseId: "bench", actualWeight: 40, actualReps: "10", rpe: 8 }
      ]
    );

    expect(result.targetWeight).toBe(45);
  });

  it("holds or reduces after repeated high fatigue", () => {
    const result = recommendProgression(
      {
        id: "bench",
        targetWeight: 60,
        reps: "8-10"
      },
      [
        { plannedExerciseId: "bench", actualWeight: 60, actualReps: "7", rpe: 9 },
        { plannedExerciseId: "bench", actualWeight: 60, actualReps: "6", rpe: 10 }
      ]
    );

    expect(result.targetWeight).toBe(55);
    expect(result.reps).toBe("6-8");
  });
});
