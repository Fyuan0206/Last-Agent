import { NextResponse } from "next/server";
import { GameEngine } from "@/lib/game-engine";

export async function POST() {
  try {
    const gameEngine = GameEngine.getInstance();
    await gameEngine.resetGame();

    return NextResponse.json({
      code: 0,
      data: {
        message: "游戏已重置",
        currentDay: 1,
      },
    });
  } catch (error) {
    console.error("Reset game error:", error);
    return NextResponse.json(
      { code: -1, message: "重置游戏失败" },
      { status: 500 }
    );
  }
}