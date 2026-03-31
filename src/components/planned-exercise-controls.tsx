"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type ControlsProps = {
  plannedExerciseId: string;
  currentSets: number;
  currentReps: string;
  currentTargetWeight: number | null;
  catalog: Array<{
    id: string;
    name: string;
  }>;
};

export function PlannedExerciseControls({
  plannedExerciseId,
  currentSets,
  currentReps,
  currentTargetWeight,
  catalog
}: ControlsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sets, setSets] = useState(currentSets);
  const [reps, setReps] = useState(currentReps);
  const [targetWeight, setTargetWeight] = useState(
    currentTargetWeight === null ? "" : String(currentTargetWeight)
  );
  const [swapId, setSwapId] = useState(catalog[0]?.id ?? "");
  const [message, setMessage] = useState<string | null>(null);

  function runRequest(url: string, body: unknown) {
    startTransition(async () => {
      setMessage(null);
      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setMessage(payload?.error ?? "Update failed.");
        return;
      }

      setMessage("Updated.");
      router.refresh();
    });
  }

  return (
    <div className="grid" style={{ marginTop: "0.75rem" }}>
      <div className="grid three">
        <input
          className="field"
          type="number"
          min={1}
          max={12}
          value={sets}
          onChange={(event) => setSets(Number(event.target.value))}
        />
        <input
          className="field"
          type="text"
          value={reps}
          onChange={(event) => setReps(event.target.value)}
        />
        <input
          className="field"
          type="number"
          step="0.5"
          value={targetWeight}
          onChange={(event) => setTargetWeight(event.target.value)}
        />
      </div>
      <div className="stack">
        <button
          className="button"
          type="button"
          disabled={pending}
          onClick={() =>
            runRequest("/api/planned-exercises/edit", {
              plannedExerciseId,
              sets,
              reps,
              targetWeight: targetWeight === "" ? null : Number(targetWeight)
            })
          }
        >
          Save prescription
        </button>
      </div>
      <div className="grid two">
        <select className="select" value={swapId} onChange={(event) => setSwapId(event.target.value)}>
          {catalog.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
        <button
          className="button"
          type="button"
          disabled={pending}
          onClick={() =>
            runRequest("/api/planned-exercises/swap", {
              plannedExerciseId,
              newExerciseId: swapId,
              reason: "User requested a manual substitution."
            })
          }
        >
          Swap exercise
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </div>
  );
}
