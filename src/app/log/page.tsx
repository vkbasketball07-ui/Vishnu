import Link from "next/link";
import { auth } from "@/auth";
import { WorkoutLogForm } from "@/components/workout-log-form";
import { getLatestPlan } from "@/lib/plan-service";

export default async function LogPage() {
  const session = await auth();
  const plan = session?.user?.id ? await getLatestPlan(session.user.id) : null;

  if (!session?.user) {
    return (
      <section className="panel">
        <h2>Sign in to log workouts</h2>
        <Link href="/login" className="button primary">
          Sign in
        </Link>
      </section>
    );
  }

  if (!plan?.workoutDays[0]) {
    return (
      <section className="panel">
        <h2>No active plan yet</h2>
        <p>Generate a plan first so we have a session to log against.</p>
        <Link href="/onboarding" className="button primary">
          Start onboarding
        </Link>
      </section>
    );
  }

  const firstDay = plan.workoutDays[0];

  return (
    <div className="dashboard-shell" style={{ paddingBottom: "3rem" }}>
      <aside className="dashboard-sidebar">
        <section className="panel">
          <p className="kicker">Workout log</p>
          <h1 style={{ fontSize: "3rem" }}>{firstDay.label}</h1>
          <p>
            Capture the actual session so PulsePlan can compare prescription versus performance.
          </p>
        </section>
        <section className="panel">
          <p className="kicker">Today&apos;s focus</p>
          <h3>{firstDay.goal}</h3>
          <p>{firstDay.notes}</p>
        </section>
      </aside>
      <div className="dashboard-main">
        <WorkoutLogForm
          workoutPlanId={plan.id}
          workoutDayId={firstDay.id}
          exercises={firstDay.exercises.map((exercise) => ({
            id: exercise.id,
            exercise: { name: exercise.exercise.name },
            sets: exercise.sets,
            reps: exercise.reps,
            targetWeight: exercise.targetWeight
          }))}
        />
      </div>
    </div>
  );
}
