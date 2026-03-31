import { describe, expect, it } from "vitest";
import { generatePlan } from "../src/lib/plan-generator";

describe("generatePlan", () => {
  it("returns a restricted fallback when risk is high", async () => {
    const plan = await generatePlan(
      {
        healthHistory: "Recent surgery",
        injuries: "Back pain",
        limitations: "Avoid heavy lifting",
        goals: ["Get stronger"],
        experienceLevel: "beginner",
        workoutFrequency: 3,
        availableEquipment: ["bodyweight"],
        workoutDuration: 30,
        preferences: "Short sessions.",
        dislikes: "Complex movements."
      },
      {
        riskLevel: "HIGH",
        summary: "High risk",
        flags: ["surgery"],
        restricted: true
      }
    );

    expect(plan.status).toBe("RESTRICTED");
    expect(plan.workoutDays).toHaveLength(1);
  });
});
