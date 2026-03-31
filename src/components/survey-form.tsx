"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const goals = ["Build muscle", "Lose fat", "Get stronger", "Improve energy"];
const equipment = [
  "bodyweight",
  "dumbbell",
  "kettlebell",
  "barbell",
  "rack",
  "bench",
  "cable-machine",
  "leg-press-machine",
  "leg-curl-machine"
];

type FormState = {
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

const initialState: FormState = {
  healthHistory: "No major medical conditions.",
  injuries: "No current injuries.",
  limitations: "No movement limitations.",
  goals: ["Build muscle"],
  experienceLevel: "beginner",
  workoutFrequency: 3,
  availableEquipment: ["dumbbell", "bench"],
  workoutDuration: 45,
  preferences: "I like straightforward full-body workouts.",
  dislikes: "I dislike complicated Olympic lifting."
};

export function SurveyForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function toggleValue(key: "goals" | "availableEquipment", value: string) {
    setForm((current) => {
      const next = new Set(current[key]);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return { ...current, [key]: Array.from(next) };
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const surveyResponse = await fetch("/api/survey", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!surveyResponse.ok) {
        const payload = await surveyResponse.json().catch(() => null);
        setError(payload?.error ?? "Unable to save your survey.");
        return;
      }

      const surveyPayload = await surveyResponse.json();
      const planResponse = await fetch("/api/plan/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ surveyResponseId: surveyPayload.survey.id })
      });

      if (!planResponse.ok) {
        const payload = await planResponse.json().catch(() => null);
        setError(payload?.error ?? "Your survey was saved, but plan generation failed.");
        return;
      }

      router.push("/plan");
      router.refresh();
    });
  }

  return (
    <form className="panel grid" onSubmit={onSubmit}>
      <div>
        <p className="kicker">Step 1</p>
        <h2>Tell PulsePlan about you</h2>
        <p>
          We use your training background, goals, and safety notes to build a conservative
          starting program.
        </p>
      </div>

      <div className="grid two">
        <div>
          <label className="label" htmlFor="healthHistory">
            Health history
          </label>
          <textarea
            id="healthHistory"
            className="textarea"
            value={form.healthHistory}
            onChange={(event) => setForm({ ...form, healthHistory: event.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="injuries">
            Injuries
          </label>
          <textarea
            id="injuries"
            className="textarea"
            value={form.injuries}
            onChange={(event) => setForm({ ...form, injuries: event.target.value })}
          />
        </div>
      </div>

      <div className="grid two">
        <div>
          <label className="label" htmlFor="limitations">
            Movement limitations
          </label>
          <textarea
            id="limitations"
            className="textarea"
            value={form.limitations}
            onChange={(event) => setForm({ ...form, limitations: event.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="preferences">
            Workout preferences
          </label>
          <textarea
            id="preferences"
            className="textarea"
            value={form.preferences}
            onChange={(event) => setForm({ ...form, preferences: event.target.value })}
          />
        </div>
      </div>

      <div>
        <label className="label">Goals</label>
        <div className="checkbox-group">
          {goals.map((goal) => (
            <label key={goal} className="chip">
              <input
                type="checkbox"
                checked={form.goals.includes(goal)}
                onChange={() => toggleValue("goals", goal)}
              />
              {goal}
            </label>
          ))}
        </div>
      </div>

      <div className="grid three">
        <div>
          <label className="label" htmlFor="experienceLevel">
            Experience level
          </label>
          <select
            id="experienceLevel"
            className="select"
            value={form.experienceLevel}
            onChange={(event) =>
              setForm({
                ...form,
                experienceLevel: event.target.value as FormState["experienceLevel"]
              })
            }
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="workoutFrequency">
            Days per week
          </label>
          <input
            id="workoutFrequency"
            className="field"
            type="number"
            min={2}
            max={6}
            value={form.workoutFrequency}
            onChange={(event) =>
              setForm({ ...form, workoutFrequency: Number(event.target.value) })
            }
          />
        </div>
        <div>
          <label className="label" htmlFor="workoutDuration">
            Minutes per workout
          </label>
          <input
            id="workoutDuration"
            className="field"
            type="number"
            min={20}
            max={120}
            value={form.workoutDuration}
            onChange={(event) =>
              setForm({ ...form, workoutDuration: Number(event.target.value) })
            }
          />
        </div>
      </div>

      <div>
        <label className="label">Equipment available</label>
        <div className="checkbox-group">
          {equipment.map((item) => (
            <label key={item} className="chip">
              <input
                type="checkbox"
                checked={form.availableEquipment.includes(item)}
                onChange={() => toggleValue("availableEquipment", item)}
              />
              {item}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="dislikes">
          Exercise dislikes
        </label>
        <textarea
          id="dislikes"
          className="textarea"
          value={form.dislikes}
          onChange={(event) => setForm({ ...form, dislikes: event.target.value })}
        />
      </div>

      {error ? <div className="callout">{error}</div> : null}

      <div className="stack">
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? "Building your plan..." : "Save survey and generate plan"}
        </button>
      </div>
    </form>
  );
}
