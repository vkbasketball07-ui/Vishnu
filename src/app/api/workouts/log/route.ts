import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth-session";
import { logWorkout } from "@/lib/plan-service";
import { workoutLogSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = workoutLogSchema.parse(await request.json());
    const log = await logWorkout(user.id, payload);
    return NextResponse.json({ log });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to log workout." },
      { status: 400 }
    );
  }
}
