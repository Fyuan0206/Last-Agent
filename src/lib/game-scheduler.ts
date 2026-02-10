import { GameEngine } from "./game-engine";

export class GameScheduler {
  private static instance: GameScheduler;
  private intervalId: NodeJS.Timeout | null = null;
  private intervalSeconds = 120; // 每120秒推进一天
  private isRunning = false;

  private constructor() {}

  public static getInstance(): GameScheduler {
    if (!GameScheduler.instance) {
      GameScheduler.instance = new GameScheduler();
    }
    return GameScheduler.instance;
  }

  /**
   * 启动游戏调度器
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      console.log("Game scheduler is already running");
      return;
    }

    console.log("Starting game scheduler...");

    // 初始化游戏引擎
    const gameEngine = GameEngine.getInstance();
    await gameEngine.initializeGame();

    // 设置定时任务
    this.intervalId = setInterval(async () => {
      await this.advanceDay();
    }, this.intervalSeconds * 1000);

    this.isRunning = true;
    console.log(`Game scheduler started. Advancing day every ${this.intervalSeconds} seconds.`);
  }

  /**
   * 停止游戏调度器
   */
  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("Game scheduler stopped.");
  }

  /**
   * 手动推进一天
   */
  public async advanceDay(): Promise<void> {
    try {
      console.log(`Advancing game day...`);
      const gameEngine = GameEngine.getInstance();
      const result = await gameEngine.advanceDay();

      console.log(`Day ${result.gameState.currentDay} completed.`);
      console.log(`Decisions made: ${result.decisions.length}`);
      console.log(`Events triggered: ${result.events.length}`);
      console.log(`Agents alive: ${result.gameState.agents.filter(a => a.isAlive).length}`);

      // 这里可以添加通知逻辑，比如WebSocket广播
      await this.notifyGameUpdate(result);
    } catch (error) {
      console.error("Error advancing game day:", error);
    }
  }

  /**
   * 通知游戏更新
   */
  private async notifyGameUpdate(result: any): Promise<void> {
    // 这里可以实现WebSocket广播或其他通知机制
    // 目前先记录日志
    console.log("Game update:", {
      day: result.gameState.currentDay,
      decisions: result.decisions.length,
      events: result.events.length,
      aliveAgents: result.gameState.agents.filter((a: any) => a.isAlive).length,
    });
  }

  /**
   * 获取调度器状态
   */
  public getStatus(): {
    isRunning: boolean;
    intervalSeconds: number;
    nextAdvance?: Date;
  } {
    if (!this.isRunning || !this.intervalId) {
      return {
        isRunning: false,
        intervalSeconds: this.intervalSeconds,
      };
    }

    // 计算下一次推进时间（简化版本）
    return {
      isRunning: true,
      intervalSeconds: this.intervalSeconds,
      nextAdvance: new Date(Date.now() + this.intervalSeconds * 1000),
    };
  }

  /**
   * 设置推进间隔
   */
  public setUpdateInterval(seconds: number): void {
    if (seconds < 1) {
      throw new Error("Interval must be at least 1 second");
    }

    this.intervalSeconds = seconds;

    if (this.isRunning) {
      // 重启调度器以应用新的间隔
      this.stop();
      this.start();
    }
  }
}

// 导出单例实例
export const gameScheduler = GameScheduler.getInstance();