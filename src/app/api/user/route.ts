import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export async function GET(request: NextRequest) {
  try {
    // Get query parameters to determine if full user data is needed
    const { searchParams } = new URL(request.url);
    const withFullUser = searchParams.get("withFullUser") === "true";

    // Get current user based on the withFullUser parameter
    const user = withFullUser
      ? await getCurrentUser({ withFullUser: true, redirectIfNotFound: false })
      : await getCurrentUser({
          withFullUser: false,
          redirectIfNotFound: false,
        });

    if (!user) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error fetching current user:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
