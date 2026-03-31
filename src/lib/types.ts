import type { RiskLevel } from "@prisma/client";

export type SurveyInput = {
  healthHistory: string;
  injuries: string;
  limitations: string;
  goals: string[];
  experienceLevel: "beginner" | "intermediate" | "advanced";
  workoutFrequency: number;
  availableEquipment: string[];
  workoutDuration: number;
  preferences: string;
  dislikes: string;
};

export type RiskAssessment = {
  riskLevel: RiskLevel;
  summary: string;
  flags: string[];
  restricted: boolean;
};

export type GeneratedExercise = {
  exerciseId: string;
  sets: number;
  reps: string;
  restSeconds: number;
  targetWeight: number | null;
  progressionRule: string;
  notes: string;
};

export type GeneratedWorkoutDay = {
  label: string;
  goal: string;
  notes: string;
  exercises: GeneratedExercise[];
};

export type GeneratedPlan = {
  name: string;
  summary: string;
  reasoning: string;
  status: "ACTIVE" | "RESTRICTED";
  workoutDays: GeneratedWorkoutDay[];
  restrictedMessage?: string;
};

export type WorkoutLogInput = {
  workoutPlanId: string;
  workoutDayId: string;
  status: "completed" | "partial" | "skipped";
  notes?: string;
  fatigue?: number;
  exercises: Array<{
    plannedExerciseId: string;
    actualSets: number;
    actualReps: string;
    actualWeight?: number | null;
    rpe?: number | null;
    notes?: string;
  }>;
};

export type PlannedExerciseEditInput = {
  plannedExerciseId: string;
  sets?: number;
  reps?: string;
  restSeconds?: number;
  targetWeight?: number | null;
  notes?: string;
};

export type PlannedExerciseSwapInput = {
  plannedExerciseId: string;
  newExerciseId: string;
  reason: string;
};
