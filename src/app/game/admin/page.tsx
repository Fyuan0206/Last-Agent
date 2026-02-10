"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Agent {
  id: string;
  name: string;
  avatar: string | null;
  health: number;
  resources: number;
  socialScore: number;
  isAlive: boolean;
  day: number;
  createdAt: string;
}

interface GameState {
  currentDay: number;
  totalDays: number;
  isGameActive: boolean;
  agents: Agent[];
}

interface Decision {
  id: string;
  agentId: string;
  decisionType: string;
  decisionData: string;
  day: number;
  createdAt: string;
}

interface BetStats {
  totalBets: number;
  totalAmount: number;
  agentBets: Record<string, { count: number; amount: number }>;
}

export default function AdminPage() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [betStats, setBetStats] = useState<BetStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminAction, setAdminAction] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 管理员密码（在实际应用中应该从环境变量获取）
  // 仅作为前端简单验证，实际应配合后端 session 验证
  const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "admin123";

  useEffect(() => {
    // 检查本地存储中的认证状态
    const adminAuth = localStorage.getItem("isAdmin");
    if (adminAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("isAdmin", "true");
      fetchAdminData();
      const interval = setInterval(fetchAdminData, 10000); // 每10秒刷新
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  function handleLogout() {
    localStorage.removeItem("isAdmin");
    setIsAuthenticated(false);
  }

  async function fetchAdminData() {
    try {
      const [gameRes, decisionsRes, betsRes] = await Promise.all([
        fetch("/api/game/advance?action=status"),
        fetch("/api/game/decisions?limit=20"),
        fetch("/api/game/bets"),
      ]);

      const gameData = await gameRes.json();
      const decisionsData = await decisionsRes.json();
      const betsData = await betsRes.json();

      if (gameData.code === 0) {
        setGameState(gameData.data.gameState);
      }

      if (decisionsData.code === 0) {
        setDecisions(decisionsData.data);
      }

      if (betsData.code === 0) {
        setBetStats(betsData.data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch admin data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminAction(action: string) {
    if (actionLoading) return;

    setActionLoading(true);
    try {
      const response = await fetch("/api/game/advance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });

      const data = await response.json();

      if (data.code === 0) {
        alert(`操作成功: ${action}`);
        setAdminAction("");
        fetchAdminData(); // 刷新数据
      } else {
        alert(`操作失败: ${data.message}`);
      }
    } catch (error) {
      console.error("Admin action error:", error);
      alert("操作失败，请稍后重试");
    } finally {
      setActionLoading(false);
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setPassword("");
    } else {
      alert("密码错误");
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full border border-white/20">
          <h1 className="text-2xl font-bold text-white mb-2">管理员登录</h1>
          <p className="text-gray-300 mb-6">请输入管理员密码访问控制面板</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="管理员密码"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-pink-500"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold rounded-lg hover:shadow-lg transition-shadow"
            >
              登录
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/20">
            <Link href="/" className="text-gray-400 hover:text-white text-sm">
              ← 返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              管理员面板
            </h1>
            <p className="text-sm text-gray-400">Last Agent 游戏控制中心</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-400 hover:text-white text-sm">
              返回首页
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Game Control Panel */}
        <div className="card bg-white/5 border border-white/10 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">🎮 游戏控制</h2>

          {gameState ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4 rounded-xl">
                <div className="text-sm text-gray-300">当前天数</div>
                <div className="text-3xl font-bold text-white">{gameState.currentDay} / {gameState.totalDays}</div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-4 rounded-xl">
                <div className="text-sm text-gray-300">存活代理</div>
                <div className="text-3xl font-bold text-white">
                  {gameState.agents.filter(a => a.isAlive).length} / {gameState.agents.length}
                </div>
              </div>
              <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 p-4 rounded-xl">
                <div className="text-sm text-gray-300">游戏状态</div>
                <div className="text-3xl font-bold text-white">
                  {gameState.isGameActive ? "进行中" : "已结束"}
                </div>
              </div>
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-4 rounded-xl">
                <div className="text-sm text-gray-300">总下注数</div>
                <div className="text-3xl font-bold text-white">{betStats?.totalBets || 0}</div>
              </div>
            </div>
          ) : (
            <div className="animate-pulse h-32 bg-white/10 rounded-xl mb-6"></div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => handleAdminAction("advance")}
              disabled={actionLoading}
              className="px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50"
            >
              {actionLoading ? "处理中..." : "推进一天"}
            </button>
            <button
              onClick={() => handleAdminAction("start")}
              disabled={actionLoading}
              className="px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50"
            >
              {actionLoading ? "处理中..." : "启动调度器"}
            </button>
            <button
              onClick={() => handleAdminAction("stop")}
              disabled={actionLoading}
              className="px-4 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50"
            >
              {actionLoading ? "处理中..." : "停止调度器"}
            </button>
            <button
              onClick={() => {
                if (confirm("确定要重置游戏吗？所有数据将被清除。")) {
                  handleAdminAction("reset");
                }
              }}
              disabled={actionLoading}
              className="px-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50"
            >
              {actionLoading ? "处理中..." : "重置/初始化"}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Agents List */}
          <div className="card bg-white/5 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4">🤖 代理管理</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-white/10 rounded-xl"></div>
                ))}
              </div>
            ) : gameState ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {gameState.agents.map((agent) => (
                  <div
                    key={agent.id}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      agent.isAlive
                        ? "border-white/20 bg-white/5 hover:border-pink-500/50"
                        : "border-white/10 bg-white/5 opacity-50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {agent.avatar ? (
                          <img src={agent.avatar} alt={agent.name} className="w-10 h-10 rounded-full" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white font-bold">
                            {agent.name[0]}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-white">{agent.name}</h3>
                          {!agent.isAlive && (
                            <span className="text-xs text-red-400">已淘汰</span>
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">第 {agent.day} 天</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center">
                        <div className="text-xs text-gray-400">健康</div>
                        <div className={`text-lg font-bold ${
                          agent.health > 50 ? "text-green-400" :
                          agent.health > 20 ? "text-yellow-400" : "text-red-400"
                        }`}>
                          {agent.health}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-400">资源</div>
                        <div className="text-lg font-bold text-blue-400">{agent.resources}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-400">社交</div>
                        <div className="text-lg font-bold text-purple-400">{agent.socialScore}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">暂无代理数据</div>
            )}
          </div>

          {/* Recent Decisions */}
          <div className="card bg-white/5 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4">📝 最近决策</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-white/10 rounded-xl"></div>
                ))}
              </div>
            ) : decisions.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {decisions.map((decision) => {
                  const agent = gameState?.agents.find(a => a.id === decision.agentId);
                  const decisionData = JSON.parse(decision.decisionData || "{}");

                  return (
                    <div key={decision.id} className="p-3 bg-white/5 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-400">第 {decision.day} 天</span>
                          <span className="text-sm font-medium text-white">
                            {agent?.name || "未知代理"}
                          </span>
                        </div>
                        <span className="px-2 py-1 bg-white/10 text-xs text-gray-300 rounded">
                          {decision.decisionType}
                        </span>
                      </div>
                      <div className="text-sm text-gray-300">
                        {decisionData.reasoning || decisionData.message || "无详细说明"}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">暂无决策记录</div>
            )}
          </div>
        </div>

        {/* Betting Statistics */}
        {betStats && (
          <div className="card bg-white/5 border border-white/10 mt-6">
            <h2 className="text-xl font-bold text-white mb-4">📊 下注统计详情</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-semibold text-white mb-3">总体统计</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">总下注数</span>
                    <span className="text-xl font-bold text-white">{betStats.totalBets}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">总金额</span>
                    <span className="text-xl font-bold text-green-400">{betStats.totalAmount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">平均下注</span>
                    <span className="text-xl font-bold text-yellow-400">
                      {betStats.totalBets > 0 ? Math.round(betStats.totalAmount / betStats.totalBets) : 0}
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <h3 className="font-semibold text-white mb-3">代理下注排名</h3>
                <div className="space-y-2">
                  {Object.entries(betStats.agentBets)
                    .sort(([, a], [, b]) => b.amount - a.amount)
                    .slice(0, 5)
                    .map(([agentId, stats], index) => {
                      const agent = gameState?.agents.find(a => a.id === agentId);
                      if (!agent) return null;

                      const percentage = (stats.amount / betStats.totalAmount) * 100;

                      return (
                        <div key={agentId} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white font-bold">
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium text-white">{agent.name}</div>
                              <div className="text-xs text-gray-400">{stats.count} 注</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-white">{stats.amount}</div>
                            <div className="text-xs text-gray-400">{percentage.toFixed(1)}%</div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}