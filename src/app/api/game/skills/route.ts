import { GameEngine } from "@/lib/game-engine";
import { LifeSkillType } from "@/lib/game/skills";
import { NextResponse } from "next/server";

const gameEngine = GameEngine.getInstance();

/**
 * 获取代理技能信息
 */
export async function GET(request: Request) {
  try {
    // 初始化游戏状态（如果尚未初始化）
    if (!gameEngine.getGameState()) {
      await gameEngine.initializeGame();
    }

    const gameState = gameEngine.getGameState();
    if (!gameState) {
      return NextResponse.json({ error: "游戏状态未初始化" }, { status: 500 });
    }

    // 获取所有代理的技能信息
    const agentsWithSkills = gameState.agents.map(agent => ({
      id: agent.id,
      name: agent.name,
      skills: agent.skills,
      location: agent.location,
      financialStatus: agent.financialStatus,
      job: agent.job,
      business: agent.business,
      social: agent.social,
      lifestyle: agent.lifestyle,
    }));

    return NextResponse.json(agentsWithSkills);
  } catch (error) {
    console.error("获取技能信息错误:", error);
    return NextResponse.json({ error: "获取技能信息失败" }, { status: 500 });
  }
}

/**
 * 获取所有可用的生活技能类型
 */
export async function POST(request: Request) {
  try {
    const { action } = await request.json();
    
    if (action === "getSkillTypes") {
      // 获取所有生活技能类型
      const skillTypes = Object.values(LifeSkillType);
      
      return NextResponse.json({
        success: true,
        skillTypes,
        message: "获取技能类型成功"
      });
    }

    return NextResponse.json({ error: "无效的操作" }, { status: 400 });
  } catch (error) {
    console.error("获取技能类型错误:", error);
    return NextResponse.json({ error: "获取技能类型失败" }, { status: 500 });
  }
}
