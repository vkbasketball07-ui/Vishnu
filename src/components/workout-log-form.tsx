"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type LogProps = {
  workoutPlanId: string;
  workoutDayId: string;
  exercises: Array<{
    id: string;
    exercise: {
      name: string;
    };
    sets: number;
    reps: string;
    targetWeight: number | null;
  }>;
};

export function WorkoutLogForm({ workoutPlanId, workoutDayId, exercises }: LogProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [rows, setRows] = useState(
    exercises.map((exercise) => ({
      plannedExerciseId: exercise.id,
      actualSets: exercise.sets,
      actualReps: exercise.reps,
      actualWeight: exercise.targetWeight,
      rpe: 7
    }))
  );

  function updateRow(index: number, key: string, value: string) {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index
          ? {
              ...row,
              [key]:
                key === "actualReps"
                  ? value
                  : value === ""
                    ? null
                    : Number(value)
            }
          : row
      )
    );
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/workouts/log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          workoutPlanId,
          workoutDayId,
          status: "completed",
          notes: "Logged from the dashboard",
          fatigue: 7,
          exercises: rows
        })
      });

      if (!response.ok) {
        setMessage("We couldn't save this workout. Try again once your backend is connected.");
        return;
      }

      setMessage("Workout saved.");
      router.refresh();
    });
  }

  return (
    <form className="panel grid" onSubmit={onSubmit}>
      <div>
        <p className="kicker">Log</p>
        <h2>Record today&apos;s session</h2>
      </div>
      {exercises.map((exercise, index) => (
        <div key={exercise.id} className="grid three">
          <div>
            <strong>{exercise.exercise.name}</strong>
            <p>
              Planned {exercise.sets} x {exercise.reps}
            </p>
          </div>
          <input
            className="field"
            type="text"
            value={rows[index]?.actualReps ?? ""}
            onChange={(event) => updateRow(index, "actualReps", event.target.value)}
          />
          <input
            className="field"
            type="number"
            step="0.5"
            value={rows[index]?.actualWeight ?? ""}
            onChange={(event) => updateRow(index, "actualWeight", event.target.value)}
          />
        </div>
      ))}
      <div className="stack">
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save workout"}
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </form>
  );
}
