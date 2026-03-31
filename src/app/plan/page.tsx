import Link from "next/link";
import { auth } from "@/auth";
import { PlannedExerciseControls } from "@/components/planned-exercise-controls";
import { prisma } from "@/lib/db";
import { getLatestPlan, getPlanHistory } from "@/lib/plan-service";

export default async function PlanPage() {
  const session = await auth();
  const plan = session?.user?.id ? await getLatestPlan(session.user.id) : null;
  const history = session?.user?.id ? await getPlanHistory(session.user.id) : [];

  if (!session?.user) {
    return (
      <section className="panel" style={{ marginBottom: "3rem" }}>
        <h2>Sign in to build your plan</h2>
        <p>You&apos;ll need an authenticated account before survey responses and workouts can be saved.</p>
        <Link href="/login" className="button primary">
          Sign in
        </Link>
      </section>
    );
  }

  if (!plan) {
    return (
      <section className="panel" style={{ marginBottom: "3rem" }}>
        <p className="kicker">No plan yet</p>
        <h2>Your plan will appear here after onboarding</h2>
        <p>Complete the survey and PulsePlan will generate a safe starting program for you.</p>
        <Link href="/onboarding" className="button primary">
          Go to onboarding
        </Link>
      </section>
    );
  }

  const catalog = await prisma.exercise.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" }
  });

  const riskLevel = plan.surveyResponse ? plan.surveyResponse.riskLevel.toLowerCase() : "low";
  const generationContext = plan.generationContext as { restrictedMessage?: string | null };
  const totalExercises = plan.workoutDays.reduce((count, day) => count + day.exercises.length, 0);
  const weeklySessions = plan.workoutDays.length;
  const averageExercises = Math.round(totalExercises / Math.max(1, weeklySessions));

  return (
    <div className="dashboard-shell" style={{ paddingBottom: "3rem" }}>
      <aside className="dashboard-sidebar">
        <section className="panel">
          <div className="stack" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p className="kicker">Current plan</p>
              <h1 style={{ fontSize: "3rem" }}>{plan.name}</h1>
              <p>{plan.summary}</p>
            </div>
            <span className={`pill ${riskLevel}`}>Risk {riskLevel}</span>
          </div>

          {generationContext.restrictedMessage ? (
            <div className="callout" style={{ marginTop: "1rem" }}>
              {generationContext.restrictedMessage}
            </div>
          ) : null}

          <div className="stats-strip">
            <div className="stat-box">
              <span className="kicker">Sessions</span>
              <strong>{weeklySessions}</strong>
            </div>
            <div className="stat-box">
              <span className="kicker">Exercises</span>
              <strong>{totalExercises}</strong>
            </div>
            <div className="stat-box">
              <span className="kicker">Avg / day</span>
              <strong>{averageExercises}</strong>
            </div>
          </div>
        </section>

        <section className="panel">
          <p className="kicker">Plan versions</p>
          <div className="version-list">
            {history.map((version) => (
              <div key={version.id} className="version-row">
                <div>
                  <strong>Version {version.version}</strong>
                  <p>{version.name}</p>
                </div>
                <span className="pill low">{version.status.toLowerCase()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <p className="kicker">Quick actions</p>
          <div className="grid">
            <Link href="/log" className="button primary">
              Log a workout
            </Link>
            <Link href="/onboarding" className="button">
              Regenerate from survey
            </Link>
          </div>
        </section>
      </aside>

      <div className="dashboard-main">
        {plan.workoutDays.map((day) => (
          <section key={day.id} className="plan-day">
            <div className="plan-day-header">
              <div>
                <p className="kicker">{day.label}</p>
                <h2>{day.goal}</h2>
                <p>{day.notes}</p>
              </div>
              <span className="pill moderate">{day.exercises.length} exercises</span>
            </div>
            <div>
              {day.exercises.map((exercise) => (
                <div key={exercise.id} className="exercise-row">
                  <div className="exercise-topline">
                    <strong>{exercise.exercise.name}</strong>
                    <span className="exercise-meta">
                      {exercise.exercise.movementType} • {exercise.exercise.difficulty}
                    </span>
                  </div>
                  <p>
                    {exercise.sets} sets • {exercise.reps} • rest {exercise.restSeconds}s
                    {exercise.targetWeight ? ` • ${exercise.targetWeight} lb` : ""}
                  </p>
                  <p>{exercise.progressionRule}</p>
                  <PlannedExerciseControls
                    plannedExerciseId={exercise.id}
                    currentSets={exercise.sets}
                    currentReps={exercise.reps}
                    currentTargetWeight={exercise.targetWeight}
                    catalog={catalog}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
