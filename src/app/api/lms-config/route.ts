import { NextResponse } from "next/server";
import { getLmsConfig } from "@/lib/lmsConfig";

export async function GET() {
  const config = await getLmsConfig();
  return NextResponse.json({ config });
}
