import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, createSessionToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const passcode =
      typeof body?.passcode === "string" ? body.passcode.trim() : "";

    const expectedPasscode = process.env.APP_PASSCODE;
    const authSecret = process.env.AUTH_SECRET;

    if (!expectedPasscode || !authSecret) {
      return NextResponse.json(
        { error: "Server authentication is not configured." },
        { status: 500 },
      );
    }

    if (!passcode || passcode !== expectedPasscode) {
      return NextResponse.json(
        { error: "Invalid passcode. Please try again." },
        { status: 401 },
      );
    }

    const token = await createSessionToken(authSecret);
    const res = NextResponse.json({ authenticated: true });

    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
