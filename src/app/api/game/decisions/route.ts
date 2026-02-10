import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const agentId = searchParams.get("agentId");
    const day = searchParams.get("day");

    const where: any = {};

    if (agentId) {
      where.agentId = agentId;
    }

    if (day) {
      where.day = parseInt(day);
    }

    const decisions = await prisma.decision.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // 解析decisionData字段
    const parsedDecisions = decisions.map(decision => ({
      ...decision,
      decisionData: tryParseJSON(decision.decisionData),
    }));

    return NextResponse.json({
      code: 0,
      data: parsedDecisions,
    });
  } catch (error) {
    console.error("Get decisions error:", error);
    return NextResponse.json(
      { code: -1, message: "获取决策记录失败" },
      { status: 500 }
    );
  }
}

/**
 * 获取决策统计
 */
async function getStats() {
  try {
    // 按类型统计
    const typeStats = await prisma.decision.groupBy({
      by: ["decisionType"],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: "desc",
        },
      },
    });

    // 按天数统计
    const dayStats = await prisma.decision.groupBy({
      by: ["day"],
      _count: {
        id: true,
      },
      orderBy: {
        day: "desc",
      },
      take: 10,
    });

    // 活跃代理（决策次数最多的代理）
    const activeAgents = await prisma.decision.groupBy({
      by: ["agentId"],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: "desc",
        },
      },
      take: 5,
    });

    // 获取代理信息
    const agentIds = activeAgents.map(a => a.agentId);
    const agents = await prisma.agent.findMany({
      where: {
        id: {
          in: agentIds,
        },
      },
      select: {
        id: true,
        name: true,
        avatar: true,
      },
    });

    const activeAgentsWithInfo = activeAgents.map(stat => ({
      ...stat,
      agent: agents.find(a => a.id === stat.agentId),
    }));

    return {
      typeStats,
      dayStats,
      activeAgents: activeAgentsWithInfo,
      totalDecisions: typeStats.reduce((sum, stat) => sum + (stat._count?.id || 0), 0),
    };
  } catch (error) {
    console.error("Get decision stats error:", error);
    return null;
  }
}

/**
 * 解析JSON字符串，如果失败返回原字符串
 */
function tryParseJSON(str: string): any {
  try {
    return JSON.parse(str);
  } catch {
    return str;
  }
}

/**
 * 创建决策记录（供内部使用）
 */
async function createDecision(data: {
  agentId: string;
  decisionType: string;
  decisionData: any;
  day: number;
}) {
  try {
    const decision = await prisma.decision.create({
      data: {
        agentId: data.agentId,
        decisionType: data.decisionType,
        decisionData: typeof data.decisionData === "string"
          ? data.decisionData
          : JSON.stringify(data.decisionData),
        day: data.day,
      },
    });

    return decision;
  } catch (error) {
    console.error("Create decision error:", error);
    throw error;
  }
}

/**
 * 获取代理的决策历史
 */
async function getAgentDecisionHistory(agentId: string, limit: number = 20) {
  try {
    const decisions = await prisma.decision.findMany({
      where: { agentId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return decisions.map(decision => ({
      ...decision,
      decisionData: tryParseJSON(decision.decisionData),
    }));
  } catch (error) {
    console.error(`Get agent ${agentId} decision history error:`, error);
    return [];
  }
}