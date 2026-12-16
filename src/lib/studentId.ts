import { prisma } from "./prisma";

export async function generateStudentId(gender: "MALE" | "FEMALE"): Promise<string> {
  const year2 = new Date().getFullYear().toString().slice(-2); // e.g., "26"
  const genderDigit = gender === "FEMALE" ? "5" : "4";

  for (let i = 0; i < 40; i++) {
    const random3 = String(Math.floor(100 + Math.random() * 900));
    const candidate = `TGL${year2}${genderDigit}${random3}`;
    const exists = await prisma.user.findUnique({
      where: { studentId: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
  }

  throw new Error("Could not generate unique Student ID. Please retry.");
}
