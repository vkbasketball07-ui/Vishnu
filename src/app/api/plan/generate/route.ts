import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSessionUser } from "@/lib/auth-session";
import { createWorkoutPlan } from "@/lib/plan-service";

const schema = z.object({
  surveyResponseId: z.string().min(1)
});

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = schema.parse(await request.json());
    const plan = await createWorkoutPlan(user.id, payload.surveyResponseId);
    return NextResponse.json({ plan });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create plan." },
      { status: 400 }
    );
  }
}
