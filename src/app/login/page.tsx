import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <section className="panel" style={{ maxWidth: "42rem", margin: "2rem auto 4rem" }}>
      <p className="kicker">Account</p>
      <h1 style={{ fontSize: "3rem" }}>Sign in to start your plan</h1>
      <p>
        Google OAuth is configured through Auth.js. Add the environment variables from
        `.env.example`, then connect your database and provider credentials.
      </p>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/onboarding" });
        }}
      >
        <button className="button primary" type="submit">
          Continue with Google
        </button>
      </form>
    </section>
  );
}
