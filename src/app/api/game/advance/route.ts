import { NextResponse } from "next/server";
import { GameEngine } from "@/lib/game-engine";

export async function POST() {
  try {
    const gameEngine = GameEngine.getInstance();

    // 确保游戏已初始化
    const gameState = gameEngine.getGameState();
    if (!gameState) {
      await gameEngine.initializeGame();
    }

    // 推进一天
    const result = await gameEngine.advanceDay();

    return NextResponse.json({
      code: 0,
      data: {
        currentDay: result.gameState.currentDay,
        decisions: result.decisions.length,
        events: result.events.length,
        message: `成功推进到第 ${result.gameState.currentDay} 天`,
      },
      details: result,
    });
  } catch (error: any) {
    console.error("Advance day error:", error);

    let message = "推进失败";
    if (error.message === "Game is already processing") {
      message = "游戏正在处理中，请稍后再试";
    } else if (error.message.includes("Failed to initialize")) {
      message = "游戏初始化失败";
    }

    return NextResponse.json(
      { code: -1, message },
      { status: 500 }
    );
  }
}