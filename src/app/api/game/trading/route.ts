import { GameEngine } from "@/lib/game-engine";
import { NextResponse } from "next/server";
import { BUSINESS_OPPORTUNITIES, INVESTMENT_OPPORTUNITIES } from "@/lib/game/map";

const gameEngine = GameEngine.getInstance();

/**
 * 获取经济活动信息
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

    // 获取经济管理器
    const economyManager = gameState.economyManager;
    
    // 获取所有可用的工作、业务和投资
    const availableJobs = economyManager.searchJobs();
    const availableBusinesses = BUSINESS_OPPORTUNITIES;
    const availableInvestments = INVESTMENT_OPPORTUNITIES;

    // 获取所有代理的经济信息
    const agentsWithEconomy = gameState.agents.map(agent => ({
      id: agent.id,
      name: agent.name,
      financialStatus: agent.financialStatus,
      job: agent.job,
      business: agent.business,
      investments: agent.investments,
      location: agent.location,
      skills: agent.skills,
      social: agent.social,
    }));

    const economyData = {
      availableJobs,
      availableBusinesses,
      availableInvestments,
      agents: agentsWithEconomy,
      selectedCity: gameState.selectedCity,
    };

    return NextResponse.json(economyData);
  } catch (error) {
    console.error("获取经济信息错误:", error);
    return NextResponse.json({ error: "获取经济信息失败" }, { status: 500 });
  }
}

/**
 * 执行经济操作
 */
export async function POST(request: Request) {
  try {
    const { action, agentId, data } = await request.json();
    
    if (!gameEngine.getGameState()) {
      await gameEngine.initializeGame();
    }

    const gameState = gameEngine.getGameState();
    if (!gameState) {
      return NextResponse.json({ error: "游戏状态未初始化" }, { status: 500 });
    }

    switch (action) {
      case "advanceDay":
        // 推进游戏一天
        const result = await gameEngine.advanceDay();
        return NextResponse.json(result);
        
      case "resetGame":
        // 重置游戏
        const { cityName } = data;
        await gameEngine.resetGame(cityName || "北京");
        return NextResponse.json({ 
          success: true, 
          message: `游戏已重置，选择城市: ${cityName || "北京"}` 
        });
        
      default:
        return NextResponse.json({ error: "无效的操作" }, { status: 400 });
    }
  } catch (error) {
    console.error("执行经济操作错误:", error);
    return NextResponse.json({ error: "执行经济操作失败" }, { status: 500 });
  }
}
