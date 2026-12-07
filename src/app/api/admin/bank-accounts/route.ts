import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const bankAccounts = await prisma.bankAccount.findMany({
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ bankAccounts });
}

export async function POST(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const bankName = String(body.bankName || "").trim();
  const accountName = String(body.accountName || "").trim();
  const accountNumber = String(body.accountNumber || "").trim();
  const branch = String(body.branch || "").trim();
  const instructions = body.instructions ? String(body.instructions).trim() : null;

  if (!bankName || !accountName || !accountNumber || !branch) {
    return NextResponse.json(
      { error: "Bank Name, Account Name, Account Number, and Branch are required." },
      { status: 400 }
    );
  }

  const bankAccount = await prisma.bankAccount.create({
    data: {
      bankName,
      accountName,
      accountNumber,
      branch,
      instructions,
    },
  });

  return NextResponse.json({ success: true, bankAccount }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Bank account ID is required." }, { status: 400 });
  }

  const bankAccount = await prisma.bankAccount.update({
    where: { id },
    data: {
      ...(body.bankName !== undefined ? { bankName: String(body.bankName).trim() } : {}),
      ...(body.accountName !== undefined ? { accountName: String(body.accountName).trim() } : {}),
      ...(body.accountNumber !== undefined ? { accountNumber: String(body.accountNumber).trim() } : {}),
      ...(body.branch !== undefined ? { branch: String(body.branch).trim() } : {}),
      ...(body.instructions !== undefined ? { instructions: body.instructions ? String(body.instructions).trim() : null } : {}),
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
    },
  });

  return NextResponse.json({ success: true, bankAccount });
}

export async function DELETE(req: NextRequest) {
  const session = await requireSession("teacher");
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Bank account ID is required." }, { status: 400 });
  }

  await prisma.bankAccount.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
