import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  return NextResponse.json({
    status: "ok",
    input: body,
    feedback: [
      "Strengthen your impact metrics in the summary section.",
      "Add two role-specific projects to the experience section.",
      "Highlight referral-ready skills near the top.",
    ],
  });
}
