import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth-session";
import { editPlannedExercise } from "@/lib/plan-service";
import { plannedExerciseEditSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = plannedExerciseEditSchema.parse(await request.json());
    const plannedExercise = await editPlannedExercise(user.id, payload);
    return NextResponse.json({ plannedExercise });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to edit exercise." },
      { status: 400 }
    );
  }
}
