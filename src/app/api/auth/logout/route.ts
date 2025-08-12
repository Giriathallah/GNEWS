// app/api/auth/logout/route.ts
import { NextResponse } from "next/server";
import { logOut } from "@/actions/auth";

export async function POST() {
  try {
    await logOut();
    // Return success response instead of redirecting here
    return NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to logout" },
      { status: 500 }
    );
  }
}
