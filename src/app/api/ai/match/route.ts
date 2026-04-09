import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  return NextResponse.json({
    status: "ok",
    input: body,
    suggestions: [
      { employeeId: "emp-1", score: 0.92, reason: "Strong skill overlap" },
      { employeeId: "emp-2", score: 0.88, reason: "Same company target" },
    ],
  });
}
