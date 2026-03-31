import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth-session";
import { getPlanHistory } from "@/lib/plan-service";

export async function GET() {
  try {
    const user = await requireSessionUser();
    const history = await getPlanHistory(user.id);
    return NextResponse.json({ history });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch plan history." },
      { status: 400 }
    );
  }
}
