type ProgressionExercise = {
  id: string;
  targetWeight: number | null;
  reps: string;
};

type ProgressionLog = {
  plannedExerciseId: string;
  actualWeight: number | null;
  actualReps: string;
  rpe?: number | null;
};

function getRepFloor(reps: string) {
  const match = reps.match(/\d+/);
  return match ? Number(match[0]) : 8;
}

export function recommendProgression(
  exercise: ProgressionExercise,
  logs: ProgressionLog[]
): { targetWeight: number | null; reps: string; note: string } {
  if (logs.length === 0) {
    return {
      targetWeight: exercise.targetWeight,
      reps: exercise.reps,
      note: "No recent data, hold current prescription."
    };
  }

  const successfulLogs = logs.filter((log) => {
    const targetReps = getRepFloor(exercise.reps);
    const actualReps = getRepFloor(log.actualReps);
    return actualReps >= targetReps && (log.rpe ?? 7) <= 8;
  });

  if (successfulLogs.length >= 2) {
    return {
      targetWeight: exercise.targetWeight ? exercise.targetWeight + 5 : 5,
      reps: exercise.reps,
      note: "Increase load after repeated successful sessions."
    };
  }

  const hardLogs = logs.filter((log) => (log.rpe ?? 0) >= 9);
  if (hardLogs.length >= 2) {
    return {
      targetWeight: exercise.targetWeight ? Math.max(0, exercise.targetWeight - 5) : null,
      reps: `${Math.max(6, getRepFloor(exercise.reps) - 2)}-${getRepFloor(exercise.reps)}`,
      note: "Reduce load or narrow the rep target after repeated high-fatigue performances."
    };
  }

  return {
    targetWeight: exercise.targetWeight,
    reps: exercise.reps,
    note: "Hold current prescription for another week."
  };
}
