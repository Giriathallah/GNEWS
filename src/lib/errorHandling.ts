import { NextResponse } from "next/server";

export function handleServerError(error: unknown) {
  console.error("Server error:", error);

  // Handle specific error types if needed
  if (error instanceof Error) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }

  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
