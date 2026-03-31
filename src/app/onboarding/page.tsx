import { auth } from "@/auth";
import { SurveyForm } from "@/components/survey-form";

export default async function OnboardingPage() {
  const session = await auth();

  return (
    <div className="dashboard-shell" style={{ paddingBottom: "3rem" }}>
      <aside className="dashboard-sidebar">
        <section className="panel">
          <p className="kicker">Onboarding</p>
          <h1 style={{ fontSize: "3.3rem" }}>Create your training profile</h1>
          <p>
            {session?.user?.name
              ? `Welcome ${session.user.name}.`
              : "Sign in first to persist your plan and workout history."}{" "}
            The intake below powers risk screening and your initial program draft.
          </p>
        </section>
        <section className="panel">
          <p className="kicker">What we use</p>
          <div className="timeline compact">
            <div className="timeline-item">
              <span className="timeline-dot">A</span>
              <div>
                <strong>Health and injury context</strong>
                <p>Used for risk screening and exercise filtering.</p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-dot">B</span>
              <div>
                <strong>Goals and experience</strong>
                <p>Shapes volume, split, and starting complexity.</p>
              </div>
            </div>
            <div className="timeline-item">
              <span className="timeline-dot">C</span>
              <div>
                <strong>Equipment and time</strong>
                <p>Keeps the generated plan realistic for the user.</p>
              </div>
            </div>
          </div>
        </section>
      </aside>
      <div className="dashboard-main">
        <SurveyForm />
      </div>
    </div>
  );
}
