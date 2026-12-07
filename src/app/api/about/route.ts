import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const about = await prisma.siteContent.findUnique({
    where: { key: "about_page" },
  });
  return NextResponse.json({ about });
}
