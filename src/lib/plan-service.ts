import { AdjustmentType, PlanStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generatePlan } from "@/lib/plan-generator";
import { recommendProgression } from "@/lib/progression";
import { assessRisk } from "@/lib/risk";
import type {
  PlannedExerciseEditInput,
  PlannedExerciseSwapInput,
  SurveyInput,
  WorkoutLogInput
} from "@/lib/types";

function validateGeneratedPlan(plan: Awaited<ReturnType<typeof generatePlan>>, allowedExerciseIds: Set<string>) {
  for (const day of plan.workoutDays) {
    for (const exercise of day.exercises) {
      if (!allowedExerciseIds.has(exercise.exerciseId)) {
        throw new Error(`Generated plan referenced unsupported exercise ${exercise.exerciseId}`);
      }
    }
  }
}

export async function submitSurvey(userId: string, input: SurveyInput) {
  const risk = assessRisk(input);
  const survey = await prisma.surveyResponse.create({
    data: {
      userId,
      ...input,
      riskLevel: risk.riskLevel,
      riskSummary: risk.summary
    }
  });

  return { survey, risk };
}

export async function createWorkoutPlan(userId: string, surveyResponseId: string) {
  const survey = await prisma.surveyResponse.findFirst({
    where: { id: surveyResponseId, userId }
  });

  if (!survey) {
    throw new Error("Survey response not found.");
  }

  const exercises = await prisma.exercise.findMany();
  const exerciseIds = new Set(exercises.map((exercise) => exercise.id));
  const input: SurveyInput = {
    healthHistory: survey.healthHistory,
    injuries: survey.injuries,
    limitations: survey.limitations,
    goals: survey.goals,
    experienceLevel: survey.experienceLevel as SurveyInput["experienceLevel"],
    workoutFrequency: survey.workoutFrequency,
    availableEquipment: survey.availableEquipment,
    workoutDuration: survey.workoutDuration,
    preferences: survey.preferences,
    dislikes: survey.dislikes
  };
  const risk = {
    riskLevel: survey.riskLevel,
    summary: survey.riskSummary,
    flags: [],
    restricted: survey.riskLevel === "HIGH"
  };
  const generated = await generatePlan(input, risk);
  validateGeneratedPlan(generated, exerciseIds);

  const latestPlan = await prisma.workoutPlan.findFirst({
    where: { userId },
    orderBy: { version: "desc" }
  });

  return prisma.workoutPlan.create({
    data: {
      userId,
      surveyResponseId,
      name: generated.name,
      status: generated.status === "RESTRICTED" ? PlanStatus.RESTRICTED : PlanStatus.ACTIVE,
      version: (latestPlan?.version ?? 0) + 1,
      summary: generated.summary,
      generationContext: {
        reasoning: generated.reasoning,
        restrictedMessage: generated.restrictedMessage ?? null
      } satisfies Prisma.JsonObject,
      workoutDays: {
        create: generated.workoutDays.map((day, dayIndex) => ({
          dayIndex,
          label: day.label,
          goal: day.goal,
          notes: day.notes,
          exercises: {
            create: day.exercises.map((exercise, orderIndex) => ({
              exerciseId: exercise.exerciseId,
              orderIndex,
              sets: exercise.sets,
              reps: exercise.reps,
              restSeconds: exercise.restSeconds,
              targetWeight: exercise.targetWeight,
              progressionRule: exercise.progressionRule,
              notes: exercise.notes
            }))
          }
        }))
      }
    },
    include: {
      workoutDays: {
        include: {
          exercises: {
            include: {
              exercise: true
            }
          }
        }
      }
    }
  });
}

export async function getLatestPlan(userId: string) {
  return prisma.workoutPlan.findFirst({
    where: {
      userId,
      status: {
        in: [PlanStatus.ACTIVE, PlanStatus.RESTRICTED, PlanStatus.DRAFT]
      }
    },
    include: {
      surveyResponse: true,
      adjustments: {
        orderBy: { createdAt: "desc" },
        take: 10
      },
      workoutDays: {
        orderBy: { dayIndex: "asc" },
        include: {
          exercises: {
            orderBy: { orderIndex: "asc" },
            include: {
              exercise: true,
              exerciseLogs: {
                orderBy: {
                  workoutLog: {
                    completedAt: "desc"
                  }
                },
                take: 5
              }
            }
          }
        }
      }
    },
    orderBy: { version: "desc" }
  });
}

export async function getPlanHistory(userId: string) {
  return prisma.workoutPlan.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      version: true,
      status: true,
      createdAt: true
    },
    orderBy: { version: "desc" },
    take: 10
  });
}

export async function logWorkout(userId: string, input: WorkoutLogInput) {
  const plan = await prisma.workoutPlan.findFirst({
    where: { id: input.workoutPlanId, userId },
    include: {
      workoutDays: {
        select: { id: true }
      }
    }
  });

  if (!plan) {
    throw new Error("Workout plan not found.");
  }

  if (!plan.workoutDays.some((day) => day.id === input.workoutDayId)) {
    throw new Error("Workout day does not belong to this plan.");
  }

  return prisma.workoutLog.create({
    data: {
      userId,
      workoutPlanId: input.workoutPlanId,
      workoutDayId: input.workoutDayId,
      status: input.status,
      notes: input.notes ?? "",
      fatigue: input.fatigue,
      exerciseLogs: {
        create: input.exercises.map((exercise) => ({
          plannedExerciseId: exercise.plannedExerciseId,
          actualSets: exercise.actualSets,
          actualReps: exercise.actualReps,
          actualWeight: exercise.actualWeight,
          rpe: exercise.rpe,
          notes: exercise.notes ?? ""
        }))
      }
    },
    include: {
      exerciseLogs: true
    }
  });
}

export async function editPlannedExercise(userId: string, input: PlannedExerciseEditInput) {
  const plannedExercise = await prisma.plannedExercise.findFirst({
    where: {
      id: input.plannedExerciseId,
      workoutDay: {
        workoutPlan: {
          userId
        }
      }
    },
    include: {
      workoutDay: {
        include: {
          workoutPlan: true
        }
      }
    }
  });

  if (!plannedExercise) {
    throw new Error("Planned exercise not found.");
  }

  const updated = await prisma.plannedExercise.update({
    where: { id: input.plannedExerciseId },
    data: {
      sets: input.sets,
      reps: input.reps,
      restSeconds: input.restSeconds,
      targetWeight: input.targetWeight,
      notes: input.notes
    }
  });

  await prisma.planAdjustment.create({
    data: {
      workoutPlanId: plannedExercise.workoutDay.workoutPlan.id,
      type: AdjustmentType.MANUAL_EDIT,
      description: `Updated prescription for ${plannedExercise.id}`,
      payload: input
    }
  });

  return updated;
}

export async function swapPlannedExercise(userId: string, input: PlannedExerciseSwapInput) {
  const plannedExercise = await prisma.plannedExercise.findFirst({
    where: {
      id: input.plannedExerciseId,
      workoutDay: {
        workoutPlan: {
          userId
        }
      }
    },
    include: {
      workoutDay: {
        include: {
          workoutPlan: true
        }
      }
    }
  });

  if (!plannedExercise) {
    throw new Error("Planned exercise not found.");
  }

  const nextExercise = await prisma.exercise.findUnique({
    where: { id: input.newExerciseId }
  });

  if (!nextExercise) {
    throw new Error("Replacement exercise not found.");
  }

  const updated = await prisma.plannedExercise.update({
    where: { id: input.plannedExerciseId },
    data: {
      exerciseId: input.newExerciseId,
      notes: `Swapped: ${input.reason}`
    }
  });

  await prisma.planAdjustment.create({
    data: {
      workoutPlanId: plannedExercise.workoutDay.workoutPlan.id,
      type: AdjustmentType.EXERCISE_SWAP,
      description: `Swapped exercise to ${input.newExerciseId}`,
      payload: input
    }
  });

  return updated;
}

export async function runWeeklyProgression(userId: string, workoutPlanId: string) {
  const plan = await prisma.workoutPlan.findFirst({
    where: { id: workoutPlanId, userId },
    include: {
      workoutDays: {
        include: {
          exercises: {
            include: {
              exerciseLogs: {
                orderBy: {
                  workoutLog: {
                    completedAt: "desc"
                  }
                },
                take: 3
              }
            }
          }
        }
      }
    }
  });

  if (!plan) {
    throw new Error("Workout plan not found.");
  }

  const updates = [];
  for (const day of plan.workoutDays) {
    for (const exercise of day.exercises) {
      const recommendation = recommendProgression(exercise, exercise.exerciseLogs);
      if (
        recommendation.targetWeight !== exercise.targetWeight ||
        recommendation.reps !== exercise.reps
      ) {
        updates.push(
          prisma.plannedExercise.update({
            where: { id: exercise.id },
            data: {
              targetWeight: recommendation.targetWeight,
              reps: recommendation.reps,
              progressionRule: recommendation.note
            }
          })
        );
      }
    }
  }

  if (updates.length > 0) {
    await prisma.$transaction(updates);
    await prisma.planAdjustment.create({
      data: {
        workoutPlanId: plan.id,
        type: AdjustmentType.PROGRESSION,
        description: "Applied weekly progression adjustments.",
        payload: { updates: updates.length }
      }
    });
  }

  return { updatedExercises: updates.length };
}
