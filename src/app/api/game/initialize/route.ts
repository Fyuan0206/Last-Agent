import { NextResponse } from "next/server";
import { GameEngine } from "@/lib/game-engine";

export async function POST() {
  try {
    const gameEngine = GameEngine.getInstance();
    const gameState = await gameEngine.initializeGame();

    return NextResponse.json({
      code: 0,
      data: {
        message: "游戏已初始化",
        currentDay: gameState.currentDay,
        totalDays: gameState.totalDays,
        isGameActive: gameState.isGameActive,
        agents: gameState.agents.length,
      },
    });
  } catch (error) {
    console.error("Initialize game error:", error);
    return NextResponse.json(
      { code: -1, message: "初始化游戏失败" },
      { status: 500 }
    );
  }
}