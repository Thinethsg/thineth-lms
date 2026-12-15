import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

const GOOGLE_VERIFY_COOKIE = "thineth_google_verify";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "thineth-academy-super-secret-jwt-key-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(GOOGLE_VERIFY_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ verified: false });
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (payload.verified === true && typeof payload.email === "string") {
      return NextResponse.json({
        verified: true,
        email: payload.email,
        name: typeof payload.name === "string" ? payload.name : "",
      });
    }
  } catch {
    // invalid or expired
  }

  return NextResponse.json({ verified: false });
}
