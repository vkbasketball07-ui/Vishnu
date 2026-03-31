import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSessionUser } from "@/lib/auth-session";
import { runWeeklyProgression } from "@/lib/plan-service";

const schema = z.object({
  workoutPlanId: z.string().min(1)
});

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = schema.parse(await request.json());
    const result = await runWeeklyProgression(user.id, payload.workoutPlanId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to run progression." },
      { status: 400 }
    );
  }
}
