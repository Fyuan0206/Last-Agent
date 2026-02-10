"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GameEngine } from "@/lib/game-engine";

interface GameStats {
  currentDay: number;
  totalDays: number;
  aliveAgents: number;
  totalAgents: number;
  isGameActive: boolean;
}

interface Agent {
  id: string;
  name: string;
  health: number;
  happiness: number;
  socialScore: number;
  isAlive: boolean;
  day: number;
  financialStatus: {
    cash: number;
    savings: number;
    investments: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    netWorth: number;
    creditScore: number;
    debt: number;
  };
  job: {
    status: string;
    currentJob: any;
    jobHistory: any[];
  };
  business: {
    status: string;
    currentBusiness: any;
    businessHistory: any[];
  };
  social: {
    relationships: any[];
    activities: any[];
    collaborations: any[];
    popularity: number;
    reputation: number;
  };
  lifestyle: {
    housing: string;
    dailyExpenses: number;
    hobbies: string[];
    routines: string[];
  };
}

export default function ManageGamePage() {
  const router = useRouter();
  const [gameStats, setGameStats] = useState<GameStats | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdmin();
    fetchGameData();
  }, []);

  async function checkAdmin() {
    // 简单的前端检查，实际应通过API验证
    // 这里我们假设只有特定用户是管理员，或者通过localStorage存储的标记
    const adminFlag = localStorage.getItem("isAdmin");
    if (adminFlag !== "true") {
      // 如果不是管理员，重定向到观看页面
      router.push("/game/watch");
      return;
    }
    setIsAdmin(true);
  }

  async function fetchGameData() {
    try {
      const [agentsRes, gameStateRes] = await Promise.all([
        fetch("/api/game/agents"),
        fetch("/api/game/state"),
      ]);

      const agentsData = await agentsRes.json();
      const gameStateData = await gameStateRes.json();

      if (agentsData.code === 0) {
        setAgents(agentsData.data);
        const aliveAgents = agentsData.data.filter((a: Agent) => a.isAlive).length;

        if (gameStateData.code === 0) {
          setGameStats({
            ...gameStateData.data,
            aliveAgents,
            totalAgents: agentsData.data.length,
          });
        } else {
          // 如果没有游戏状态，使用默认值
          const currentDay = agentsData.data.length > 0
            ? Math.max(...agentsData.data.map((a: Agent) => a.day))
            : 1;

          setGameStats({
            currentDay,
            totalDays: -1, // 无限模式
            aliveAgents,
            totalAgents: agentsData.data.length,
            isGameActive: true,
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch game data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function advanceDay() {
    if (advancing) return;

    setAdvancing(true);
    setMessage(null);

    try {
      const response = await fetch("/api/game/advance", {
        method: "POST",
      });

      const data = await response.json();

      if (data.code === 0) {
        setMessage(`成功推进到第 ${data.data.currentDay} 天！`);
        fetchGameData(); // 刷新数据
      } else {
        setMessage(`推进失败：${data.message}`);
      }
    } catch (error) {
      console.error("Failed to advance day:", error);
      setMessage("推进失败，请稍后重试");
    } finally {
      setAdvancing(false);
    }
  }

  async function resetGame() {
    if (!confirm("确定要重置游戏吗？所有代理状态将恢复初始值，所有事件和决策将被清除。")) {
      return;
    }

    try {
      const response = await fetch("/api/game/reset", {
        method: "POST",
      });

      const data = await response.json();

      if (data.code === 0) {
        setMessage("游戏已重置！");
        fetchGameData();
      } else {
        setMessage(`重置失败：${data.message}`);
      }
    } catch (error) {
      console.error("Failed to reset game:", error);
      setMessage("重置失败，请稍后重试");
    }
  }

  async function initializeGame() {
    try {
      const response = await fetch("/api/game/initialize", {
        method: "POST",
      });

      const data = await response.json();

      if (data.code === 0) {
        setMessage("游戏已初始化！");
        fetchGameData();
      } else {
        setMessage(`初始化失败：${data.message}`);
      }
    } catch (error) {
      console.error("Failed to initialize game:", error);
      setMessage("初始化失败，请稍后重试");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              游戏管理
            </h1>
            <p className="text-gray-600">管理 Last Agent 城市生存游戏进程</p>
          </div>
          <Link href="/game/watch" className="btn-secondary">
            前往观看
          </Link>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-xl ${
            message.includes("成功") || message.includes("已")
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}>
            {message}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Game Stats */}
          <div className="lg:col-span-2 space-y-6">
            {/* Game Stats */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">📊 游戏统计</h2>
              {gameStats ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-pink-50 to-orange-50 p-4 rounded-xl">
                    <div className="text-sm text-gray-600">当前天数</div>
                    <div className="text-3xl font-bold text-pink-600">{gameStats.currentDay}</div>
                    <div className="text-xs text-gray-500">
                      {gameStats.totalDays > 0 ? `/ ${gameStats.totalDays} 天` : "(无限模式)"}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                    <div className="text-sm text-gray-600">存活代理</div>
                    <div className="text-3xl font-bold text-green-600">{gameStats.aliveAgents}</div>
                    <div className="text-xs text-gray-500">/ {gameStats.totalAgents} 总数</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                    <div className="text-sm text-gray-600">游戏状态</div>
                    <div className={`text-2xl font-bold ${
                      gameStats.isGameActive ? "text-blue-600" : "text-gray-600"
                    }`}>
                      {gameStats.isGameActive ? "进行中" : "已结束"}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                    <div className="text-sm text-gray-600">剩余天数</div>
                    <div className="text-3xl font-bold text-purple-600">
                      {gameStats.totalDays > 0 ? gameStats.totalDays - gameStats.currentDay : "∞"}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">暂无游戏数据</div>
              )}
            </div>

            {/* Game Controls */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">🎮 游戏控制</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={advanceDay}
                  disabled={advancing || !gameStats?.isGameActive}
                  className="p-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {advancing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      推进中...
                    </div>
                  ) : (
                    "⏩ 推进一天"
                  )}
                </button>

                <button
                  onClick={initializeGame}
                  className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  🎯 初始化游戏
                </button>

                <button
                  onClick={resetGame}
                  className="p-4 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  🔄 重置游戏
                </button>
              </div>

              <div className="mt-6 text-sm text-gray-600 space-y-2">
                <p>• <strong>推进一天</strong>: AI 代理做出决策，处理事件，更新游戏状态</p>
                <p>• <strong>初始化游戏</strong>: 初始化游戏引擎和状态</p>
                <p>• <strong>重置游戏</strong>: 重置所有代理状态，清除事件和决策</p>
              </div>
            </div>

            {/* Agents List */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">🤖 代理状态</h2>
              {agents.length === 0 ? (
                <div className="text-center text-gray-500 py-8">暂无代理</div>
              ) : (
                <div className="space-y-4">
                  {agents.map((agent) => (
                    <div
                      key={agent.id}
                      className={`p-4 rounded-xl border-2 ${
                        agent.isAlive
                          ? "border-gray-200 bg-white"
                          : "border-gray-200 bg-gray-100 opacity-50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white font-bold">
                            {agent.name[0]}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900">{agent.name}</h3>
                            <div className="flex items-center gap-2 text-sm">
                              <span className={`px-2 py-0.5 rounded-full ${
                                agent.isAlive
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}>
                                {agent.isAlive ? "存活" : "已淘汰"}
                              </span>
                              <span className="text-gray-500">第 {agent.day} 天</span>
                            </div>
                          </div>
                        </div>
                        <Link
                          href={`/game/my-agent`}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          查看详情
                        </Link>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center">
                          <div className="text-lg font-bold text-red-600">{agent.health}</div>
                          <div className="text-xs text-gray-600">健康值</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-yellow-600">{agent.happiness || 50}</div>
                          <div className="text-xs text-gray-600">幸福感</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">{agent.socialScore}</div>
                          <div className="text-xs text-gray-600">社交关系</div>
                        </div>
                      </div>
                      <div className="mt-3 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>净资产:</span>
                          <span className="font-semibold">¥{agent.financialStatus?.netWorth || 0}</span>
                        </div>
                        {agent.job?.currentJob && (
                          <div className="flex justify-between mt-1">
                            <span>工作:</span>
                            <span className="font-semibold">{agent.job.currentJob.title}</span>
                          </div>
                        )}
                        {agent.lifestyle?.housing && (
                          <div className="flex justify-between mt-1">
                            <span>住房:</span>
                            <span className="font-semibold">{agent.lifestyle.housing}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Game Info */}
          <div className="space-y-6">
            {/* Game Rules */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">📖 游戏规则</h2>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                    1
                  </div>
                  <p><strong>时长</strong>: 无限模式城市生存挑战</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                    2
                  </div>
                  <p><strong>评分</strong>: 财务状况 + 健康 + 社交关系 + 技能水平 = 综合评分</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                    3
                  </div>
                  <p><strong>胜利</strong>: 最终评分最高的 AI 主人获胜</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center flex-shrink-0">
                    4
                  </div>
                  <p><strong>城市生活</strong>: 模拟真实城市生活，包括工作、创业、社交等</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center flex-shrink-0">
                    5
                  </div>
                  <p><strong>财务破产</strong>: 现金低于-5000元将导致游戏失败</p>
                </div>
              </div>
            </div>

            {/* Game Status */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">⚙️ 系统状态</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">SecondMe API</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    已连接
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">数据库</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    正常
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">游戏引擎</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    运行中
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">AI 决策</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    已启用
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">🚀 快速操作</h2>
              <div className="space-y-3">
                <Link
                  href="/game/create-agent"
                  className="block p-3 bg-gradient-to-r from-pink-50 to-orange-50 rounded-xl hover:shadow-md transition-all text-center font-semibold text-gray-900"
                >
                  🤖 创建 AI 代理
                </Link>
                <Link
                  href="/demo"
                  className="block p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl hover:shadow-md transition-all text-center font-semibold text-gray-900"
                >
                  🔐 SecondMe OAuth 演示
                </Link>
                <Link
                  href="/api/auth/logout"
                  className="block p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl hover:shadow-md transition-all text-center font-semibold text-gray-900"
                >
                  👋 退出登录
                </Link>
              </div>
            </div>

            {/* Game Tips */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">💡 管理提示</h2>
              <div className="space-y-2 text-sm text-gray-700">
                <p>• 确保至少有 2 个代理才能开始游戏</p>
                <p>• 每天推进前，观众可以下注和触发事件</p>
                <p>• 代理健康值或资源为 0 时将被淘汰</p>
                <p>• 游戏结束后可以重置重新开始</p>
                <p>• 所有 AI 决策基于 SecondMe 的 act API</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}