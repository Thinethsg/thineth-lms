import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "thineth_lms_session";

export interface SessionPayload {
  userId: string;
  role: "student" | "teacher";
  studentId: string | null;
  fullName: string;
  email: string;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "thineth-academy-super-secret-jwt-key-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId !== "string" ||
      (payload.role !== "student" && payload.role !== "teacher")
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role,
      studentId: typeof payload.studentId === "string" ? payload.studentId : null,
      fullName: typeof payload.fullName === "string" ? payload.fullName : "",
      email: typeof payload.email === "string" ? payload.email : "",
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireSession(
  requiredRole?: "student" | "teacher"
): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;
  if (requiredRole && session.role !== requiredRole) return null;
  return session;
}
