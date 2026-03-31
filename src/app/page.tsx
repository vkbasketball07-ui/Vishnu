import Link from "next/link";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="landing">
      <section className="hero">
        <section className="hero-card hero-copy">
          <span className="eyebrow">Safety-first training plans</span>
          <h1>Build workouts that feel personal, not generic.</h1>
          <p>
            PulsePlan guides users through a quick intake, screens for elevated risk, generates a
            structured plan, and keeps the program adaptive as workouts get logged.
          </p>
          <div className="hero-actions">
            <Link href={session?.user ? "/onboarding" : "/login"} className="button primary">
              {session?.user ? "Start onboarding" : "Sign in with Google"}
            </Link>
            <Link href="/plan" className="button">
              Explore the dashboard
            </Link>
          </div>

          <div className="hero-band">
            <div>
              <span className="kicker">Survey</span>
              <strong>Health + goals + gear</strong>
            </div>
            <div>
              <span className="kicker">Generation</span>
              <strong>Structured plan output</strong>
            </div>
            <div>
              <span className="kicker">Progression</span>
              <strong>Weekly adjustments</strong>
            </div>
          </div>
        </section>

        <aside className="hero-metrics">
          <div className="metric feature-glow">
            <span className="kicker">Survey</span>
            <strong>60 sec</strong>
            <p>Health history, goals, experience, equipment, and preferences.</p>
          </div>
          <div className="metric">
            <span className="kicker">Plan output</span>
            <strong>Multi-week</strong>
            <p>Sessions include sets, reps, rest, starting load guidance, and progression notes.</p>
          </div>
          <div className="metric">
            <span className="kicker">Adaptation</span>
            <strong>Weekly</strong>
            <p>Simple progression rules raise, hold, or reduce load based on logged effort.</p>
          </div>
        </aside>
      </section>

      <section className="grid two landing-section">
        <article className="panel">
          <p className="kicker">How it works</p>
          <h2>From intake to training in one clear flow</h2>
          <div className="timeline">
            <div className="timeline-item">
              <span className="timeline-dot">1</span>
              <div>
                <strong>Profile the athlete</strong>
                <p>Capture training history, injuries, recovery limits, equipment, and schedule.</p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-dot">2</span>
              <div>
                <strong>Screen for risk</strong>
                <p>Conservatively route higher-risk users away from standard plan generation.</p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-dot">3</span>
              <div>
                <strong>Generate a structured split</strong>
                <p>Every day is created with exercise ids, sets, reps, rest, and progression rules.</p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-dot">4</span>
              <div>
                <strong>Refine as workouts happen</strong>
                <p>Users log actual performance and the next week adapts accordingly.</p>
              </div>
            </div>
          </div>
        </article>

        <article className="panel dashboard-preview">
          <p className="kicker">Dashboard preview</p>
          <h2>A web app built for fast scanning</h2>
          <div className="preview-shell">
            <div className="preview-side">
              <span className="preview-chip active">Today</span>
              <span className="preview-chip">Plan</span>
              <span className="preview-chip">Progress</span>
            </div>
            <div className="preview-main">
              <div className="preview-card">
                <span className="kicker">Monday</span>
                <strong>Upper strength</strong>
                <p>Bench press, pulldown, split squat, plank</p>
              </div>
              <div className="preview-grid">
                <div className="preview-card">
                  <span className="kicker">Load target</span>
                  <strong>+5 lb</strong>
                </div>
                <div className="preview-card">
                  <span className="kicker">Completion</span>
                  <strong>92%</strong>
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="grid three landing-section">
        <article className="panel">
          <p className="kicker">Why this MVP</p>
          <h3>Personalized without chaos</h3>
          <p>The generator is constrained to approved exercise ids and validated before saving.</p>
        </article>
        <article className="panel">
          <p className="kicker">Safety</p>
          <h3>Conservative by default</h3>
          <p>High-risk answers trigger restricted guidance rather than pretending every user is low risk.</p>
        </article>
        <article className="panel">
          <p className="kicker">Editing</p>
          <h3>Flexible where it matters</h3>
          <p>Users can swap movements and tune prescriptions without losing the structured plan model.</p>
        </article>
      </section>
    </div>
  );
}
