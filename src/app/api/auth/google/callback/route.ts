import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";

export const GOOGLE_VERIFY_COOKIE = "thineth_google_verify";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "thineth-academy-super-secret-jwt-key-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      new URL("/register?google_error=cancelled", origin)
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/register?google_error=missing_config", origin)
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/register?google_error=token_failed", origin)
      );
    }

    const tokenData = await tokenRes.json();
    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userRes.ok) {
      return NextResponse.redirect(
        new URL("/register?google_error=userinfo_failed", origin)
      );
    }

    const profile = await userRes.json();
    const email = String(profile.email || "").trim().toLowerCase();
    const name = String(profile.name || "").trim();

    if (!email || !profile.email_verified) {
      return NextResponse.redirect(
        new URL("/register?google_error=email_not_verified", origin)
      );
    }

    const token = await new SignJWT({ email, name, verified: true })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("30m")
      .sign(getJwtSecret());

    const response = NextResponse.redirect(
      new URL("/register?google_verified=1", origin)
    );
    response.cookies.set(GOOGLE_VERIFY_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 30,
    });
    return response;
  } catch {
    return NextResponse.redirect(
      new URL("/register?google_error=unexpected", origin)
    );
  }
}
