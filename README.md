# PulsePlan

PulsePlan is a web-first workout planner that uses a safety-conscious onboarding survey, structured plan generation, and workout logging to help users follow a personalized strength program.

## What is implemented

- Next.js App Router skeleton with responsive landing, login, onboarding, plan, and workout log pages
- Auth.js with Google OAuth wiring and Prisma adapter setup
- PostgreSQL Prisma schema covering users, surveys, exercises, workout plans, workout days, planned exercises, workout logs, exercise logs, and plan adjustments
- AI plan orchestration with:
  - conservative risk assessment
  - fallback rules-based plan generation
  - OpenAI-powered structured plan generation when `OPENAI_API_KEY` is configured
- API routes for:
  - auth session handling
  - survey submission
  - plan generation
  - current plan fetch
  - plan history fetch
  - workout logging
  - manual planned-exercise edits
  - exercise swaps
  - weekly progression
- Manual plan editing UI on the plan page
- Unit tests for risk logic, progression logic, and restricted-plan generation

## Setup

1. Install Node.js 20+ and npm.
2. Copy `.env.example` to `.env` and fill in:
   - PostgreSQL connection string
   - Auth secret
   - Google OAuth credentials
   - OpenAI API key and optional model
3. Install dependencies:

```bash
npm install
```

4. Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Seed the starter exercise catalog:

```bash
npm run prisma:seed
```

6. Start the dev server:

```bash
npm run dev
```

## Notes

- If `OPENAI_API_KEY` is missing, PulsePlan falls back to a deterministic local plan builder.
- High-risk survey responses intentionally avoid producing a standard full workout plan.
- The current environment where this repo was scaffolded did not have Node.js/npm installed, so dependency installation, migrations, and runtime verification still need to be run after the toolchain is added.
