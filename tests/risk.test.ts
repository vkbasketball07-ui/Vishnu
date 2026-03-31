import { describe, expect, it } from "vitest";
import { assessRisk } from "../src/lib/risk";

describe("assessRisk", () => {
  it("flags high-risk responses conservatively", () => {
    const result = assessRisk({
      healthHistory: "Recent heart surgery and chest pain history.",
      injuries: "No current injuries.",
      limitations: "Doctor said no intense exercise yet.",
      goals: ["Build muscle"],
      experienceLevel: "beginner",
      workoutFrequency: 3,
      availableEquipment: ["dumbbell"],
      workoutDuration: 45,
      preferences: "Keep it simple.",
      dislikes: "None."
    });

    expect(result.riskLevel).toBe("HIGH");
    expect(result.restricted).toBe(true);
  });

  it("returns moderate risk for pain-related limitations", () => {
    const result = assessRisk({
      healthHistory: "General good health.",
      injuries: "Shoulder pain from old volleyball injury.",
      limitations: "Some knee pain during deep squats.",
      goals: ["Get stronger"],
      experienceLevel: "intermediate",
      workoutFrequency: 4,
      availableEquipment: ["barbell", "bench"],
      workoutDuration: 60,
      preferences: "Upper body focus.",
      dislikes: "Burpees."
    });

    expect(result.riskLevel).toBe("MODERATE");
    expect(result.restricted).toBe(false);
  });
});
