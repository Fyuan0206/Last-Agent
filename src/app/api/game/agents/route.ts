import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ code: 0, data: agents });
  } catch (error) {
    console.error("Get agents error:", error);
    return NextResponse.json({ code: -1, message: "获取代理列表失败" }, { status: 500 });
  }
}
