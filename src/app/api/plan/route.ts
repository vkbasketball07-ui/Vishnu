import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth-session";
import { getLatestPlan } from "@/lib/plan-service";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const plan = await getLatestPlan(user.id);
    return NextResponse.json({ plan });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch plan." },
      { status: 400 }
    );
  }
}
