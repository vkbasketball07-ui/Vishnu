import OpenAI from "openai";
import { EXERCISE_CATALOG } from "@/lib/exercise-catalog";
import { buildContraindicationTags } from "@/lib/risk";
import type { GeneratedPlan, RiskAssessment, SurveyInput } from "@/lib/types";

function getDaysForFrequency(frequency: number) {
  if (frequency <= 2) return ["Day 1", "Day 2"];
  if (frequency === 3) return ["Day 1", "Day 2", "Day 3"];
  if (frequency === 4) return ["Day 1", "Day 2", "Day 3", "Day 4"];
  return ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"];
}

function chooseExercises(input: SurveyInput) {
  const equipment = new Set(input.availableEquipment.map((item) => item.toLowerCase()));
  const blockedTags = new Set(buildContraindicationTags(input));

  return EXERCISE_CATALOG.filter((exercise) => {
    const hasCompatibleEquipment = exercise.equipment.some(
      (tool) => tool === "bodyweight" || equipment.has(tool.toLowerCase())
    );
    const violatesSafety = exercise.contraindicationTags.some((tag) => blockedTags.has(tag));

    if (!hasCompatibleEquipment || violatesSafety) {
      return false;
    }

    if (input.experienceLevel === "beginner" && exercise.difficulty === "intermediate") {
      return false;
    }

    return true;
  });
}

function rotateExercises<T>(items: T[], startIndex: number, count: number) {
  if (items.length === 0) {
    return [];
  }

  return Array.from({ length: count }, (_, offset) => items[(startIndex + offset) % items.length]);
}

function buildFallbackPlan(input: SurveyInput, risk: RiskAssessment): GeneratedPlan {
  if (risk.restricted) {
    return {
      name: "Movement Readiness Plan",
      summary:
        "A restricted fallback recommendation focused on low-intensity activity until the user has medical clearance.",
      reasoning: risk.summary,
      status: "RESTRICTED",
      restrictedMessage:
        "Your responses suggest that a standard strength program may not be appropriate without input from a licensed healthcare or fitness professional.",
      workoutDays: [
        {
          label: "Recovery Day",
          goal: "Gentle movement",
          notes: "Prioritize walking, breathing drills, and pain-free mobility only.",
          exercises: [
            {
              exerciseId: "plank",
              sets: 2,
              reps: "20-30 sec",
              restSeconds: 45,
              targetWeight: null,
              progressionRule: "Hold steady",
              notes: "Only perform if comfortable and cleared."
            }
          ]
        }
      ]
    };
  }

  const exercises = chooseExercises(input);
  const days = getDaysForFrequency(input.workoutFrequency);

  return {
    name: `${input.goals[0]} Foundation Plan`,
    summary: "A conservative starter split built from the local rules engine.",
    reasoning: risk.summary,
    status: "ACTIVE",
    workoutDays: days.map((label, index) => ({
      label,
      goal: index % 2 === 0 ? "Full-body strength" : "Accessory and stability",
      notes:
        "Use a load that leaves 2-3 reps in reserve on most sets. Stop immediately if pain increases.",
      exercises: rotateExercises(exercises, index, Math.min(4, exercises.length)).map(
        (exercise, exerciseIndex) => ({
          exerciseId: exercise.id,
          sets: exerciseIndex === 0 ? 4 : 3,
          reps: exercise.movementType === "core" ? "20-30 sec" : "8-12",
          restSeconds: exerciseIndex === 0 ? 120 : 75,
          targetWeight: null,
          progressionRule:
            "Increase 2.5-5 lb once all sets are completed cleanly for two sessions.",
          notes: `Selected for ${input.experienceLevel} users with ${input.availableEquipment.join(", ")} access.`
        })
      )
    }))
  };
}

function parseModelResponse(content: string): GeneratedPlan | null {
  try {
    const parsed = JSON.parse(content) as GeneratedPlan;
    if (!parsed.workoutDays?.length) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function generatePlan(
  input: SurveyInput,
  risk: RiskAssessment
): Promise<GeneratedPlan> {
  if (risk.restricted) {
    return buildFallbackPlan(input, risk);
  }

  const candidates = chooseExercises(input);
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return buildFallbackPlan(input, risk);
  }

  const client = new OpenAI({ apiKey });
  const prompt = {
    profile: input,
    risk,
    allowedExerciseIds: candidates.map((exercise) => exercise.id),
    constraints: {
      allowedStatus: ["ACTIVE"],
      requiredFields: [
        "name",
        "summary",
        "reasoning",
        "status",
        "workoutDays[].label",
        "workoutDays[].goal",
        "workoutDays[].notes",
        "workoutDays[].exercises[].exerciseId",
        "workoutDays[].exercises[].sets",
        "workoutDays[].exercises[].reps",
        "workoutDays[].exercises[].restSeconds",
        "workoutDays[].exercises[].targetWeight",
        "workoutDays[].exercises[].progressionRule",
        "workoutDays[].exercises[].notes"
      ]
    }
  };

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      instructions:
        "You are a conservative strength programming assistant. Return strict JSON only. Never invent exercise ids. Prefer beginner-safe prescriptions where uncertainty exists.",
      input: JSON.stringify(prompt)
    });

    const content = response.output_text;
    const parsed = parseModelResponse(content);
    if (parsed) {
      return parsed;
    }
  } catch {
    return buildFallbackPlan(input, risk);
  }

  return buildFallbackPlan(input, risk);
}
