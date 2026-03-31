import { z } from "zod";

export const surveySchema = z.object({
  healthHistory: z.string().min(2),
  injuries: z.string().min(2),
  limitations: z.string().min(2),
  goals: z.array(z.string()).min(1),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  workoutFrequency: z.number().int().min(2).max(6),
  availableEquipment: z.array(z.string()).min(1),
  workoutDuration: z.number().int().min(20).max(120),
  preferences: z.string().min(2),
  dislikes: z.string().min(2)
});

export const workoutLogSchema = z.object({
  workoutPlanId: z.string().min(1),
  workoutDayId: z.string().min(1),
  status: z.enum(["completed", "partial", "skipped"]),
  notes: z.string().optional(),
  fatigue: z.number().int().min(1).max(10).optional(),
  exercises: z.array(
    z.object({
      plannedExerciseId: z.string().min(1),
      actualSets: z.number().int().min(0),
      actualReps: z.string().min(1),
      actualWeight: z.number().nonnegative().nullable().optional(),
      rpe: z.number().int().min(1).max(10).nullable().optional(),
      notes: z.string().optional()
    })
  )
});

export const plannedExerciseEditSchema = z.object({
  plannedExerciseId: z.string().min(1),
  sets: z.number().int().min(1).max(12).optional(),
  reps: z.string().min(1).optional(),
  restSeconds: z.number().int().min(15).max(300).optional(),
  targetWeight: z.number().nonnegative().nullable().optional(),
  notes: z.string().optional()
});

export const plannedExerciseSwapSchema = z.object({
  plannedExerciseId: z.string().min(1),
  newExerciseId: z.string().min(1),
  reason: z.string().min(2)
});
