import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface BetRequest {
  agentId: string;
  amount: number;
  viewerName?: string;
}

export interface BetStats {
  totalBets: number;
  totalAmount: number;
  agentBets: Record<string, { count: number; amount: number }>;
}

export async function GET() {
  try {
    // 获取所有下注
    const bets = await prisma.bet.findMany({
      where: { isPlaced: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    // 计算统计信息
    const stats: BetStats = {
      totalBets: bets.length,
      totalAmount: bets.reduce((sum, bet) => sum + bet.amount, 0),
      agentBets: {},
    };

    // 按代理统计
    for (const bet of bets) {
      if (!stats.agentBets[bet.agentId]) {
        stats.agentBets[bet.agentId] = { count: 0, amount: 0 };
      }
      stats.agentBets[bet.agentId].count++;
      stats.agentBets[bet.agentId].amount += bet.amount;
    }

    return NextResponse.json({
      code: 0,
      data: {
        bets,
        stats,
      },
    });
  } catch (error) {
    console.error("Get bets error:", error);
    return NextResponse.json(
      { code: -1, message: "获取下注记录失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { agentId, amount, viewerName }: BetRequest = await request.json();

    // 验证输入
    if (!agentId || !amount) {
      return NextResponse.json(
        { code: -1, message: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { code: -1, message: "下注金额必须大于0" },
        { status: 400 }
      );
    }

    // 检查代理是否存在且存活
    const agent = await prisma.agent.findUnique({
      where: { id: agentId },
      select: { isAlive: true },
    });

    if (!agent) {
      return NextResponse.json(
        { code: -1, message: "代理不存在" },
        { status: 404 }
      );
    }

    if (!agent.isAlive) {
      return NextResponse.json(
        { code: -1, message: "不能对已淘汰的代理下注" },
        { status: 400 }
      );
    }

    // 创建下注记录
    const bet = await prisma.bet.create({
      data: {
        agentId,
        amount,
        viewerName: viewerName || "匿名观众",
        isPlaced: true,
      },
    });

    // 更新代理的"人气值"（可以用社交分数表示）
    await prisma.agent.update({
      where: { id: agentId },
      data: {
        socialScore: {
          increment: Math.min(5, Math.floor(amount / 10)), // 每10个代币增加1点社交分，最多5点
        },
      },
    });

    return NextResponse.json({
      code: 0,
      data: bet,
      message: "下注成功",
    });
  } catch (error) {
    console.error("Create bet error:", error);
    return NextResponse.json(
      { code: -1, message: "下注失败" },
      { status: 500 }
    );
  }
}

/**
 * 获取代理的下注统计
 */
async function getAgentBets(agentId: string) {
  try {
    const bets = await prisma.bet.findMany({
      where: { agentId, isPlaced: true },
      orderBy: { createdAt: "desc" },
    });

    const totalAmount = bets.reduce((sum, bet) => sum + bet.amount, 0);
    const betCount = bets.length;

    return {
      agentId,
      betCount,
      totalAmount,
      recentBets: bets.slice(0, 10),
    };
  } catch (error) {
    console.error(`Get agent ${agentId} bets error:`, error);
    return null;
  }
}

/**
 * 计算下注赔率
 */
function calculateOdds(agentBets: Record<string, { count: number; amount: number }>): Record<string, number> {
  const totalAmount = Object.values(agentBets).reduce((sum, stats) => sum + stats.amount, 0);

  if (totalAmount === 0) {
    return {};
  }

  const odds: Record<string, number> = {};

  for (const [agentId, stats] of Object.entries(agentBets)) {
    // 简单的赔率计算：总金额 / 该代理的下注金额
    // 确保最小赔率为1.1
    odds[agentId] = Math.max(1.1, totalAmount / Math.max(1, stats.amount));
  }

  return odds;
}