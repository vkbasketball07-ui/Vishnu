import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth-session";
import { swapPlannedExercise } from "@/lib/plan-service";
import { plannedExerciseSwapSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = plannedExerciseSwapSchema.parse(await request.json());
    const plannedExercise = await swapPlannedExercise(user.id, payload);
    return NextResponse.json({ plannedExercise });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to swap exercise." },
      { status: 400 }
    );
  }
}
