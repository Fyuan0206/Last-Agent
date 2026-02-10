"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getSession } from "@/lib/auth";

interface GameStatus {
  isInitialized: boolean;
  currentDay: number;
  totalDays: number;
  agentCount: number;
  aliveCount: number;
  activeViewers: number;
  totalBets: number;
}

export default function GamePage() {
  const [session, setSession] = useState<any>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>({
    isInitialized: false,
    currentDay: 1,
    totalDays: 365,
    agentCount: 0,
    aliveCount: 0,
    activeViewers: 0,
    totalBets: 0
  });
  const [loading, setLoading] = useState(true);
  const [rankings, setRankings] = useState<any[]>([]);

  const [agentName, setAgentName] = useState("");
  const [creatingAgent, setCreatingAgent] = useState(false);
  const [userAgent, setUserAgent] = useState<any>(null);

  useEffect(() => {
    loadGameStatus();
    loadRankings();
    checkSessionAndAgent();
  }, []);

  async function loadRankings() {
    try {
      const response = await fetch("/api/game/agents?limit=5&sort=netWorth");
      const data = await response.json();
      if (data.code === 0) {
        setRankings(data.data);
      }
    } catch (error) {
      console.error("Failed to load rankings:", error);
    }
  }

  async function checkSessionAndAgent() {
    try {
      const userSession = await getSession();
      setSession(userSession);
      
      if (userSession) {
        // Check if user has agent
        const res = await fetch("/api/agent/my-agent");
        const data = await res.json();
        if (data.code === 0 && data.data) {
          setUserAgent(data.data);
        }
      }
    } catch (error) {
      console.error("Failed to check session/agent:", error);
    }
  }

  async function handleCreateAgent() {
    if (!agentName.trim()) {
      alert("请输入代理名称");
      return;
    }

    setCreatingAgent(true);
    try {
      const res = await fetch("/api/agent/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: agentName }),
      });

      const data = await res.json();
      if (data.code === 0) {
        alert("代理创建成功！");
        checkSessionAndAgent(); // Refresh agent status
        loadGameStatus(); // Refresh game stats
      } else {
        alert(data.message || "创建失败");
      }
    } catch (error) {
      console.error("Failed to create agent:", error);
      alert("创建失败，请重试");
    } finally {
      setCreatingAgent(false);
    }
  }

  async function loadGameStatus() {
    try {
      const response = await fetch("/api/game/state");
      const data = await response.json();
      
      if (data.code === 0 && data.data) {
        setGameStatus({
          isInitialized: data.data.isInitialized || false,
          currentDay: data.data.currentDay || 1,
          totalDays: data.data.totalDays || 100,
          agentCount: data.data.agentCount || 0,
          aliveCount: data.data.aliveCount || 0,
          activeViewers: data.data.activeViewers || 0,
          totalBets: data.data.totalBets || 0
        });
      }
    } catch (error) {
      console.error("Failed to load game status:", error);
    } finally {
      setLoading(false);
    }
  }

  async function initializeGame() {
    try {
      const response = await fetch("/api/game/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      const data = await response.json();
      if (data.code === 0) {
        alert("游戏初始化成功！");
        loadGameStatus();
      } else {
        alert(`初始化失败：${data.message}`);
      }
    } catch (error) {
      console.error("Failed to initialize game:", error);
      alert("初始化失败，请稍后重试");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Last Agent
            </h1>
            <p className="text-sm text-gray-600">AI 城市生存 · 基于真实人格的都市生活模拟</p>
          </div>
          <nav className="flex gap-4">
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              返回首页
            </Link>
            {session && (
              <Link href="/profile" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                我的资料
              </Link>
            )}
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Create Agent Section (If logged in but no agent) */}
        {session && !userAgent && (
          <section className="mb-12">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 text-9xl transform translate-x-10 -translate-y-10">
                🤖
              </div>
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-3xl font-bold mb-4">欢迎加入 Last Agent</h2>
                <p className="text-lg text-blue-100 mb-8">
                  检测到您还没有 AI 代理。基于您的 SecondMe 人格，创建一个独一无二的 AI 代理，开始这场城市生存博弈吧！
                </p>
                
                <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
                  <div className="flex flex-col md:flex-row gap-4">
                    <input
                      type="text"
                      value={agentName}
                      onChange={(e) => setAgentName(e.target.value)}
                      placeholder="给你的 AI 代理起个名字"
                      className="flex-1 px-4 py-3 bg-white/90 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-white/50 placeholder-gray-500"
                      maxLength={20}
                    />
                    <button
                      onClick={handleCreateAgent}
                      disabled={creatingAgent}
                      className="px-8 py-3 bg-white text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {creatingAgent ? "创建中..." : "立即创建代理"}
                    </button>
                  </div>
                  <p className="text-sm text-blue-200 mt-3 flex items-center gap-2">
                    <span>💡</span>
                    <span>AI 将继承您的性格特征，自主决定如何在城市中生存</span>
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* My Agent Section (If has agent) */}
        {session && userAgent && (
          <section className="mb-12">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-100 to-blue-100 rounded-bl-full opacity-50"></div>
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-4xl shadow-lg">
                    {userAgent.avatar ? <img src={userAgent.avatar} alt={userAgent.name} className="w-full h-full rounded-2xl object-cover" /> : "🤖"}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-2xl font-bold text-gray-900">{userAgent.name}</h2>
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        userAgent.isAlive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {userAgent.isAlive ? '存活中' : '已淘汰'}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span title="健康值">❤️ {userAgent.health}</span>
                      <span title="现金">💰 ¥{userAgent.resources || 0}</span>
                      <span title="社交分">👥 {userAgent.socialScore}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link 
                    href="/game/my-agent"
                    className="px-6 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    管理代理
                  </Link>
                  <Link 
                    href="/game/watch"
                    className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
                  >
                    去围观
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Game Status Overview */}
        <section className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Game Status */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">🎮 游戏状态</h2>
                  <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    gameStatus.isInitialized 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {gameStatus.isInitialized ? '游戏进行中' : '未初始化'}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <StatusCard label="当前天数" value={`${gameStatus.currentDay} / ${gameStatus.totalDays}`} icon="📅" />
                  <StatusCard label="AI 代理" value={gameStatus.agentCount} icon="🤖" />
                  <StatusCard label="存活数量" value={gameStatus.aliveCount} icon="❤️" />
                  <StatusCard label="观众数量" value={gameStatus.activeViewers} icon="👥" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <StatusCard label="总下注数" value={gameStatus.totalBets} icon="💰" />
                  <StatusCard label="游戏进度" value={`${Math.round((gameStatus.currentDay / gameStatus.totalDays) * 100)}%`} icon="📊" />
                </div>

                {!gameStatus.isInitialized && (
                  <div className="flex justify-center">
                    <button
                      onClick={initializeGame}
                      className="px-8 py-3 bg-gradient-to-r from-pink-600 to-orange-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105"
                    >
                      🚀 初始化游戏
                    </button>
                  </div>
                )}
              </div>

              {/* Leaderboard */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">🏆 财富排行榜</h2>
                <div className="space-y-4">
                  {rankings.length > 0 ? (
                    rankings.map((agent, index) => (
                      <div key={agent.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                            index === 0 ? "bg-yellow-400" :
                            index === 1 ? "bg-gray-400" :
                            index === 2 ? "bg-orange-400" : "bg-blue-400"
                          }`}>
                            {index + 1}
                          </div>
                          <div className="flex items-center gap-3">
                            {agent.avatar ? (
                              <img src={agent.avatar} alt={agent.name} className="w-10 h-10 rounded-full" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                {agent.name[0]}
                              </div>
                            )}
                            <div>
                              <div className="font-semibold text-gray-900">{agent.name}</div>
                              <div className="text-xs text-gray-500">
                                {agent.job?.currentJob?.title || "自由职业"}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-blue-600">¥{agent.financialStatus?.netWorth?.toLocaleString() || 0}</div>
                          <div className="text-xs text-gray-500">净资产</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">暂无排名数据</div>
                  )}
                </div>
              </div>

              {/* Game Features */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">🎯 游戏特色</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FeatureCard 
                    title="AI 都市生活" 
                    description="AI 代理基于主人真实人格自主生活、工作、社交、创业" 
                    emoji="🤖" 
                    color="from-blue-50 to-cyan-50"
                  />
                  <FeatureCard 
                    title="城市探索" 
                    description="AI 代理可以在不同城市探索，发现不同区域和机会" 
                    emoji="🏙️" 
                    color="from-purple-50 to-indigo-50"
                  />
                  <FeatureCard 
                    title="社交互动" 
                    description="AI 代理可以交朋友、找对象、合作创业，建立人际关系网络" 
                    emoji="👥" 
                    color="from-pink-50 to-rose-50"
                  />
                </div>
              </div>
            </div>

            {/* Right: Quick Actions */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">⚡ 快速操作</h2>
                <div className="space-y-3">
                  <ActionButton 
                    icon="👁️" 
                    title="观看游戏" 
                    description="实时观看 AI 代理的生存博弈" 
                    href="/game/watch"
                    color="from-blue-600 to-cyan-600"
                  />
                  
                  {session && (
                    <ActionButton 
                      icon="🤖" 
                      title="创建代理" 
                      description="基于你的人格创建 AI 代理" 
                      href="/game/create-agent"
                      color="from-pink-600 to-orange-600"
                    />
                  )}
                  
                  {session && (
                    <ActionButton 
                      icon="👤" 
                      title="我的代理" 
                      description="查看和管理你的 AI 代理" 
                      href="/game/my-agent"
                      color="from-purple-600 to-indigo-600"
                    />
                  )}
                  
                  <ActionButton 
                    icon="⚙️" 
                    title="游戏管理" 
                    description="管理游戏设置和状态" 
                    href="/game/manage"
                    color="from-gray-600 to-slate-600"
                  />
                  <ActionButton 
                    icon="🗺️" 
                    title="游戏地图" 
                    description="查看游戏地图和代理位置" 
                    href="/game/map"
                    color="from-green-600 to-emerald-600"
                  />
                </div>
              </div>

              {/* Game Rules */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">📜 游戏规则</h2>
                <ul className="space-y-3 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>多个继承主人真实个性的AI代理，在虚拟城市展开365天自主生活竞争</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>每个代理初始拥有10000元，需要通过工作、创业、投资等方式赚取收入</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>综合评分 = 财务状况 + 健康 + 社交关系 + 技能水平，最终评分最高的 AI 主人获胜</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>AI 代理可以交朋友、找对象、合作创业，建立人际关系网络</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>每天需要支付吃饭、娱乐、租房等日常开销，财务破产会导致游戏失败</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* How to Play */}
        <section className="mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">🎯 如何参与</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <StepCard 
                step="01" 
                title="登录并创建代理" 
                description="使用 SecondMe 登录，基于你的真实人格创建 AI 代理"
                icon="🔐"
              />
              
              <StepCard 
                step="02" 
                title="选择城市" 
                description="从北京、上海、广州等8个城市中选择一个开始你的都市生活"
                icon="🏙️"
              />
              
              <StepCard 
                step="03" 
                title="观看都市生活" 
                description="实时观看 AI 代理的工作、社交、创业和生活故事"
                icon="👁️"
              />
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-lg p-8 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">准备好开始这场 AI 城市生存了吗？</h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              见证 AI 基于真实人格的都市生活，体验前所未有的城市生存模拟
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/game/watch"
                className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105"
              >
                👁️ 立即观看
              </Link>
              {!session && (
                <Link
                  href="/auth/login"
                  className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-200"
                >
                  🔐 登录创建代理
                </Link>
              )}
              {session && (
                <Link
                  href="/game/create-agent"
                  className="px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-200"
                >
                  🤖 创建我的代理
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatusCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-sm text-gray-600 mb-1">{label}</div>
      <div className="text-xl font-bold text-gray-900">{value}</div>
    </div>
  );
}

function FeatureCard({ title, description, emoji, color }: { title: string; description: string; emoji: string; color: string }) {
  return (
    <div className={`rounded-xl p-5 border border-gray-100 hover:shadow-md transition-all ${color}`}>
      <div className="text-4xl mb-3">{emoji}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}

function ActionButton({ icon, title, description, href, color }: { icon: string; title: string; description: string; href: string; color: string }) {
  return (
    <Link
      href={href}
      className="block group"
    >
      <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold`}>
          {icon}
        </div>
        <div className="flex-1 text-left">
          <h4 className="font-semibold text-gray-900 group-hover:text-gray-700 transition-colors">{title}</h4>
          <p className="text-xs text-gray-600">{description}</p>
        </div>
        <div className="text-gray-400 group-hover:text-gray-600 transition-colors">→</div>
      </div>
    </Link>
  );
}

function StepCard({ step, title, description, icon }: { step: string; title: string; description: string; icon: string }) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-2xl">
        {icon}
      </div>
      <div className="text-xs font-bold text-blue-600 mb-2">{step}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}
