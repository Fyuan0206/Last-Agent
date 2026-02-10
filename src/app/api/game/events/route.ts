import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { GameEngine } from "@/lib/game-engine";

const prisma = new PrismaClient();

export interface EventRequest {
  eventType: "airdrop" | "storm" | "disease" | "earthquake" | "bounty" | "alliance";
  targetAgentId?: string;
  description?: string;
  cost?: number; // 触发事件需要的代币成本
}

export interface EventResponse {
  eventId: string;
  eventType: string;
  description: string;
  day: number;
  targetAgentId?: string;
  effects: Record<string, any>;
}

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      where: { isActive: true },
      orderBy: { day: "desc" },
      take: 20,
    });

    // 获取即将发生的事件（未来3天内）
    const gameEngine = GameEngine.getInstance();
    const gameState = gameEngine.getGameState();
    const currentDay = gameState?.currentDay || 1;

    const upcomingEvents = await prisma.event.findMany({
      where: {
        day: {
          gte: currentDay,
          lte: currentDay + 3,
        },
        isActive: true,
      },
      orderBy: { day: "asc" },
    });

    return NextResponse.json({
      code: 0,
      data: {
        recentEvents: events,
        upcomingEvents,
        currentDay,
      },
    });
  } catch (error) {
    console.error("Get events error:", error);
    return NextResponse.json(
      { code: -1, message: "获取事件列表失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { eventType, targetAgentId, description, cost = 0 }: EventRequest = await request.json();

    // 验证事件类型
    const validEventTypes = ["airdrop", "storm", "disease", "earthquake", "bounty", "alliance"];
    if (!validEventTypes.includes(eventType)) {
      return NextResponse.json(
        { code: -1, message: "无效的事件类型" },
        { status: 400 }
      );
    }

    // 获取当前游戏状态
    const gameEngine = GameEngine.getInstance();
    const gameState = gameEngine.getGameState();

    if (!gameState) {
      return NextResponse.json(
        { code: -1, message: "游戏未初始化" },
        { status: 400 }
      );
    }

    // 检查目标代理（如果指定了）
    if (targetAgentId) {
      const targetAgent = await prisma.agent.findUnique({
        where: { id: targetAgentId },
        select: { isAlive: true },
      });

      if (!targetAgent) {
        return NextResponse.json(
          { code: -1, message: "目标代理不存在" },
          { status: 404 }
        );
      }

      if (!targetAgent.isAlive) {
        return NextResponse.json(
          { code: -1, message: "不能对已淘汰的代理触发事件" },
          { status: 400 }
        );
      }
    }

    // 创建事件
    const eventDescription = description || getDefaultEventDescription(eventType, targetAgentId);
    const eventDay = gameState.currentDay + 1; // 事件在第二天生效

    const event = await prisma.event.create({
      data: {
        eventType,
        day: eventDay,
        targetAgentId: targetAgentId || null,
        description: eventDescription,
        isActive: true,
      },
    });

    // 根据事件类型应用即时效果
    const effects = await applyEventEffects(eventType, targetAgentId, eventDay);

    // 记录事件触发
    await logEventTrigger(eventType, targetAgentId, cost);

    const response: EventResponse = {
      eventId: event.id,
      eventType,
      description: eventDescription,
      day: eventDay,
      targetAgentId: targetAgentId || undefined,
      effects,
    };

    return NextResponse.json({
      code: 0,
      data: response,
      message: "事件触发成功",
    });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json(
      { code: -1, message: "触发事件失败" },
      { status: 500 }
    );
  }
}

/**
 * 获取默认事件描述
 */
function getDefaultEventDescription(eventType: string, targetAgentId?: string): string {
  const descriptions: Record<string, string> = {
    airdrop: "神秘空投物资降临荒岛",
    storm: "突如其来的暴风雨袭击荒岛",
    disease: "未知疾病在荒岛传播",
    earthquake: "荒岛发生地震，地形改变",
    bounty: "悬赏任务发布，奖励丰厚",
    alliance: "联盟邀请发出",
  };

  let description = descriptions[eventType] || "未知事件";

  if (targetAgentId) {
    description += `（针对特定代理）`;
  }

  return description;
}

/**
 * 应用事件效果
 */
async function applyEventEffects(eventType: string, targetAgentId?: string, day?: number): Promise<Record<string, any>> {
  const effects: Record<string, any> = {};

  switch (eventType) {
    case "airdrop":
      // 空投：随机选择3个代理增加资源
      const aliveAgents = await prisma.agent.findMany({
        where: { isAlive: true },
        take: 10,
      });

      const luckyAgents = aliveAgents
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      for (const agent of luckyAgents) {
        const resourceBonus = 20 + Math.floor(Math.random() * 10);
        await prisma.agent.update({
          where: { id: agent.id },
          data: {
            resources: { increment: resourceBonus },
          },
        });

        if (!effects.luckyAgents) effects.luckyAgents = [];
        effects.luckyAgents.push({
          agentId: agent.id,
          agentName: agent.name,
          resourceBonus,
        });
      }
      break;

    case "storm":
      // 暴风雨：所有代理减少健康
      await prisma.agent.updateMany({
        where: { isAlive: true },
        data: {
          health: { decrement: 15 },
          resources: { decrement: 5 },
        },
      });

      effects.healthReduction = 15;
      effects.resourceReduction = 5;
      break;

    case "disease":
      // 疾病：随机代理生病
      if (targetAgentId) {
        // 针对特定代理
        await prisma.agent.update({
          where: { id: targetAgentId },
          data: {
            health: { decrement: 30 },
          },
        });
        effects.targetHealthReduction = 30;
      } else {
        // 随机选择代理
        const sickAgents = await prisma.agent.findMany({
          where: { isAlive: true },
          take: 3,
        });

        for (const agent of sickAgents) {
          const healthReduction = 20 + Math.floor(Math.random() * 10);
          await prisma.agent.update({
            where: { id: agent.id },
            data: {
              health: { decrement: healthReduction },
            },
          });

          if (!effects.sickAgents) effects.sickAgents = [];
          effects.sickAgents.push({
            agentId: agent.id,
            agentName: agent.name,
            healthReduction,
          });
        }
      }
      break;

    case "earthquake":
      // 地震：随机破坏资源
      const affectedAgents = await prisma.agent.findMany({
        where: { isAlive: true },
        take: 5,
      });

      for (const agent of affectedAgents) {
        const resourceLoss = 10 + Math.floor(Math.random() * 15);
        await prisma.agent.update({
          where: { id: agent.id },
          data: {
            resources: { decrement: resourceLoss },
          },
        });

        if (!effects.affectedAgents) effects.affectedAgents = [];
        effects.affectedAgents.push({
          agentId: agent.id,
          agentName: agent.name,
          resourceLoss,
        });
      }
      break;

    case "bounty":
      // 悬赏：完成特定任务的代理获得奖励
      effects.bountyAvailable = true;
      effects.reward = "大量资源";
      effects.task = "完成特定挑战";
      break;

    case "alliance":
      // 联盟：促进代理合作
      effects.allianceBoost = true;
      effects.socialBonus = 10;
      break;
  }

  return effects;
}

/**
 * 记录事件触发
 */
async function logEventTrigger(eventType: string, targetAgentId?: string, cost: number = 0): Promise<void> {
  // 这里可以记录事件触发日志，用于分析和统计
  console.log(`Event triggered: ${eventType}`, {
    targetAgentId,
    cost,
    timestamp: new Date().toISOString(),
  });

  // 可以保存到数据库的事件日志表
  // await prisma.eventLog.create({
  //   data: {
  //     eventType,
  //     targetAgentId,
  //     cost,
  //     triggeredAt: new Date(),
  //   },
  // });
}

/**
 * 获取事件成本
 */
function getEventCost(eventType: string): number {
  const costs: Record<string, number> = {
    airdrop: 50,
    storm: 30,
    disease: 40,
    earthquake: 60,
    bounty: 70,
    alliance: 45,
  };

  return costs[eventType] || 50;
}

/**
 * 获取事件描述和效果
 */
function getEventInfo(eventType: string): {
  name: string;
  description: string;
  cost: number;
  effects: string[];
} {
  const eventInfo: Record<string, any> = {
    airdrop: {
      name: "空投物资",
      description: "向荒岛投放补给物资，帮助代理生存",
      cost: 50,
      effects: ["随机3个代理获得20-30资源", "提升生存机会"],
    },
    storm: {
      name: "暴风雨",
      description: "引发暴风雨天气，考验代理的生存能力",
      cost: 30,
      effects: ["所有代理健康-15", "所有代理资源-5", "加速游戏进程"],
    },
    disease: {
      name: "疾病传播",
      description: "传播疾病，削弱特定或随机代理",
      cost: 40,
      effects: ["目标代理健康-30", "或随机3个代理健康-20~30", "增加淘汰风险"],
    },
    earthquake: {
      name: "地震",
      description: "引发地震，破坏代理的资源储备",
      cost: 60,
      effects: ["随机5个代理损失10-25资源", "改变游戏平衡"],
    },
    bounty: {
      name: "悬赏任务",
      description: "发布悬赏任务，激励代理完成挑战",
      cost: 70,
      effects: ["完成任务的代理获得奖励", "促进代理互动", "增加游戏趣味性"],
    },
    alliance: {
      name: "联盟邀请",
      description: "促进代理之间的合作与联盟",
      cost: 45,
      effects: ["所有代理社交分+10", "促进合作关系", "改变社交动态"],
    },
  };

  return eventInfo[eventType] || {
    name: "未知事件",
    description: "神秘事件",
    cost: 50,
    effects: ["未知效果"],
  };
}