import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth-session";
import { submitSurvey } from "@/lib/plan-service";
import { surveySchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = surveySchema.parse(await request.json());
    const result = await submitSurvey(user.id, payload);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save survey." },
      { status: 400 }
    );
  }
}
