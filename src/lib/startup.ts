import { GameEngine } from "./game-engine";
import { gameScheduler } from "./game-scheduler";

/**
 * 应用启动时初始化游戏系统
 */
export async function initializeGameSystem(): Promise<void> {
  try {
    console.log("Initializing game system...");

    // 初始化游戏引擎
    const gameEngine = GameEngine.getInstance();
    const gameState = await gameEngine.initializeGame();

    console.log("Game system initialized successfully");
    console.log(`Current game state:`);
    console.log(`- Day: ${gameState.currentDay}/${gameState.totalDays}`);
    console.log(`- Active agents: ${gameState.agents.filter(a => a.isAlive).length}/${gameState.agents.length}`);
    console.log(`- Game active: ${gameState.isGameActive}`);

    // 根据环境变量决定是否启动自动调度器
    const shouldAutoStart = process.env.GAME_AUTO_START === "true";

    if (shouldAutoStart) {
      console.log("Auto-starting game scheduler...");
      await gameScheduler.start();
    } else {
      console.log("Game scheduler not auto-started. Use API to start manually.");
    }

    // 设置进程退出时的清理
    setupCleanup();
  } catch (error) {
    console.error("Failed to initialize game system:", error);
    throw error;
  }
}

/**
 * 设置进程退出时的清理
 */
function setupCleanup(): void {
  const cleanup = () => {
    console.log("Shutting down game system...");
    gameScheduler.stop();
    console.log("Game system shutdown complete");
  };

  // 处理各种退出信号
  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);
  process.on("exit", cleanup);

  // 处理未捕获的异常
  process.on("uncaughtException", (error) => {
    console.error("Uncaught exception:", error);
    cleanup();
    process.exit(1);
  });

  // 处理未处理的Promise拒绝
  process.on("unhandledRejection", (reason, promise) => {
    console.error("Unhandled promise rejection:", reason);
    // 注意：不要在这里调用cleanup()，因为可能不是致命错误
  });
}

/**
 * 获取系统状态
 */
export function getSystemStatus(): {
  gameEngine: boolean;
  scheduler: boolean;
  initialized: boolean;
} {
  return {
    gameEngine: true, // 单例总是存在
    scheduler: gameScheduler.getStatus().isRunning,
    initialized: true,
  };
}