import { NextResponse } from "next/server";
import { GameEngine } from "@/lib/game-engine";

export async function GET() {
  try {
    const gameEngine = GameEngine.getInstance();
    const gameState = gameEngine.getGameState();

    if (!gameState) {
      // 如果游戏状态未初始化，返回默认状态
      return NextResponse.json({
        code: 0,
        data: {
          currentDay: 1,
          totalDays: -1, // 无限模式
          isGameActive: true,
        },
      });
    }

    return NextResponse.json({
      code: 0,
      data: {
        currentDay: gameState.currentDay,
        totalDays: gameState.totalDays,
        isGameActive: gameState.isGameActive,
      },
    });
  } catch (error) {
    console.error("Get game state error:", error);
    return NextResponse.json(
      { code: -1, message: "获取游戏状态失败" },
      { status: 500 }
    );
  }
}