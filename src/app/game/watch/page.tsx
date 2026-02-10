"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Agent {
  id: string;
  name: string;
  avatar: string | null;
  health: number;
  resources: number;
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
  skills: Array<{
    skillType: string;
    level: number;
    experience: number;
  }>;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isPublic: boolean;
  createdAt: string;
  sender?: Agent;
}

interface Bet {
  id: string;
  agentId: string;
  amount: number;
  viewerName: string;
  createdAt: string;
}

interface BetStats {
  totalBets: number;
  totalAmount: number;
  agentBets: Record<string, { count: number; amount: number }>;
}

export default function WatchPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedTab, setSelectedTab] = useState<"public" | "all">('public');
  const [loading, setLoading] = useState(true);
  const [currentDay, setCurrentDay] = useState(1);

  // 下注相关状态
  const [showBetModal, setShowBetModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [viewerName, setViewerName] = useState("");
  const [betting, setBetting] = useState(false);
  const [betStats, setBetStats] = useState<BetStats | null>(null);
  const [recentBets, setRecentBets] = useState<Bet[]>([]);

  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState<string>("airdrop");
  const [triggeringEvent, setTriggeringEvent] = useState(false);
  const [eventHistory, setEventHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchEventHistory();
  }, []);

  async function fetchGameData() {
    try {
      const [agentsRes, messagesRes] = await Promise.all([
        fetch("/api/game/agents"),
        fetch("/api/game/messages"),
      ]);

      const agentsData = await agentsRes.json();
      const messagesData = await messagesRes.json();

      if (agentsData.code === 0) {
        setAgents(agentsData.data);
        if (agentsData.data.length > 0) {
          setCurrentDay(agentsData.data[0].day);
        }
      }
      if (messagesData.code === 0) {
        setMessages(messagesData.data);
      }
    } catch (error) {
      console.error("Failed to fetch game data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchBetData() {
    try {
      const response = await fetch("/api/game/bets");
      const data = await response.json();

      if (data.code === 0) {
        setBetStats(data.data.stats);
        setRecentBets(data.data.bets.slice(0, 5));
      }
    } catch (error) {
      console.error("Failed to fetch bet data:", error);
    }
  }

  function openBetModal(agent: Agent) {
    setSelectedAgent(agent);
    setBetAmount(10);
    setViewerName("");
    setShowBetModal(true);
  }

  async function placeBet() {
    if (!selectedAgent || betting) return;

    setBetting(true);
    try {
      const response = await fetch("/api/game/bets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agentId: selectedAgent.id,
          amount: betAmount,
          viewerName: viewerName || undefined,
        }),
      });

      const data = await response.json();

      if (data.code === 0) {
        alert("下注成功！");
        setShowBetModal(false);
        fetchBetData(); // 刷新下注数据
      } else {
        alert(`下注失败：${data.message}`);
      }
    } catch (error) {
      console.error("Place bet error:", error);
      alert("下注失败，请稍后重试");
    } finally {
      setBetting(false);
    }
  }

  function calculateOdds(agentId: string): number {
    if (!betStats || !betStats.agentBets[agentId]) {
      return 2.0; // 默认赔率
    }

    const totalAmount = betStats.totalAmount;
    const agentAmount = betStats.agentBets[agentId].amount;

    if (agentAmount === 0) return 2.0;

    // 简单赔率计算：总金额 / 该代理的下注金额
    const odds = totalAmount / agentAmount;
    return Math.max(1.1, Math.min(odds, 5.0)); // 限制在1.1-5.0之间
  }

  const [recentDecisions, setRecentDecisions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"messages" | "events" | "decisions">("decisions");

  useEffect(() => {
    fetchGameData();
    fetchBetData();
    fetchDecisions();
    const interval = setInterval(() => {
      fetchGameData();
      fetchBetData();
      fetchDecisions();
    }, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  async function fetchDecisions() {
    try {
      const response = await fetch("/api/game/decisions?limit=20");
      const data = await response.json();
      if (data.code === 0) {
        setRecentDecisions(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch decisions:", error);
    }
  }

  const eventTypes = [
    { id: "promotion", name: "晋升机会", emoji: "📈", cost: 50, color: "from-green-100 to-emerald-100" },
    { id: "business_success", name: "业务成功", emoji: "🏢", cost: 60, color: "from-blue-100 to-cyan-100" },
    { id: "investment_return", name: "投资回报", emoji: "💰", cost: 40, color: "from-purple-100 to-pink-100" },
    { id: "illness", name: "疾病", emoji: "🤒", cost: 30, color: "from-red-100 to-orange-100" },
    { id: "social_opportunity", name: "社交机会", emoji: "👥", cost: 45, color: "from-yellow-100 to-amber-100" },
    { id: "housing_opportunity", name: "住房机会", emoji: "🏠", cost: 55, color: "from-indigo-100 to-blue-100" },
  ];

  async function triggerEvent(eventType: string) {
    setSelectedEventType(eventType);

    // 对于需要选择目标的事件，打开选择模态框
    if (eventType === "disease") {
      setShowEventModal(true);
    } else {
      await confirmTriggerEvent(eventType);
    }
  }

  async function confirmTriggerEvent(eventType: string, targetAgentId?: string) {
    if (triggeringEvent) return;

    setTriggeringEvent(true);
    try {
      const response = await fetch("/api/game/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventType,
          targetAgentId,
        }),
      });

      const data = await response.json();

      if (data.code === 0) {
        alert(`成功触发 ${eventType} 事件！`);
        setShowEventModal(false);

        // 刷新游戏数据
        fetchGameData();

        // 添加到事件历史
        setEventHistory(prev => [data.data, ...prev.slice(0, 9)]);
      } else {
        alert(`触发事件失败：${data.message}`);
      }
    } catch (error) {
      console.error("Trigger event error:", error);
      alert("触发事件失败，请稍后重试");
    } finally {
      setTriggeringEvent(false);
    }
  }

  async function fetchEventHistory() {
    try {
      const response = await fetch("/api/game/events");
      const data = await response.json();

      if (data.code === 0) {
        setEventHistory(data.data.recentEvents);
      }
    } catch (error) {
      console.error("Fetch event history error:", error);
    }
  }

  // 事件模态框
  const EventModal = () => {
    const selectedEvent = eventTypes.find(e => e.id === selectedEventType);
    const targetAgents = agents.filter(a => a.isAlive);

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">⚡ 触发事件</h3>
            <button
              onClick={() => setShowEventModal(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          {selectedEvent && (
            <div className="mb-6">
              <div className={`p-4 rounded-xl bg-gradient-to-br ${selectedEvent.color} mb-4`}>
                <div className="text-4xl mb-2">{selectedEvent.emoji}</div>
                <h4 className="font-bold text-gray-900 text-lg">{selectedEvent.name}</h4>
                <div className="text-sm text-gray-600 mt-1">消耗: {selectedEvent.cost} 代币</div>
              </div>

              {selectedEventType === "disease" && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选择目标代理
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {targetAgents.map(agent => (
                      <button
                        key={agent.id}
                        onClick={() => confirmTriggerEvent(selectedEventType, agent.id)}
                        disabled={triggeringEvent}
                        className="w-full p-3 text-left rounded-lg border border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition-colors disabled:opacity-50"
                      >
                        <div className="flex items-center gap-3">
                          {agent.avatar ? (
                            <img src={agent.avatar} alt={agent.name} className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white text-xs font-bold">
                              {agent.name[0]}
                            </div>
                          )}
                          <div>
                            <div className="font-medium">{agent.name}</div>
                            <div className="text-xs text-gray-500">
                              健康: {agent.health} | 资源: {agent.resources}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-600 mb-4">
                {selectedEventType === "promotion" && "为特定代理提供晋升机会，增加其收入和社会地位"}
                {selectedEventType === "business_success" && "帮助代理的业务获得成功，增加收入和知名度"}
                {selectedEventType === "investment_return" && "为代理的投资提供额外回报，增加其财富"}
                {selectedEventType === "illness" && "使特定代理生病，需要支付医疗费用并影响工作"}
                {selectedEventType === "social_opportunity" && "为代理提供社交机会，增加其人际关系网络"}
                {selectedEventType === "housing_opportunity" && "为代理提供更好的住房选择，改善其生活质量"}
              </div>

              {selectedEventType !== "disease" && (
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowEventModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    disabled={triggeringEvent}
                  >
                    取消
                  </button>
                  <button
                    onClick={() => confirmTriggerEvent(selectedEventType)}
                    disabled={triggeringEvent}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg hover:shadow-md disabled:opacity-50"
                  >
                    {triggeringEvent ? "触发中..." : `花费 ${selectedEvent.cost} 代币触发`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 下注模态框
  const BetModal = () => {
    if (!selectedAgent) return null;

    const odds = calculateOdds(selectedAgent.id);
    const potentialWin = Math.floor(betAmount * odds);

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">💰 下注</h3>
            <button
              onClick={() => setShowBetModal(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
              {selectedAgent.avatar ? (
                <img src={selectedAgent.avatar} alt={selectedAgent.name} className="w-12 h-12 rounded-full" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold">
                  {selectedAgent.name[0]}
                </div>
              )}
              <div>
                <h4 className="font-bold text-gray-900">{selectedAgent.name}</h4>
                <div className="flex gap-3 text-sm text-gray-600">
                  <span>❤️ {selectedAgent.health}</span>
                  <span>😊 {selectedAgent.happiness || 50}</span>
                  <span>💰 ¥{selectedAgent.financialStatus?.netWorth || 0}</span>
                </div>
                {selectedAgent.job?.currentJob && (
                  <div className="text-xs text-gray-500 mt-1">
                    💼 {selectedAgent.job.currentJob.title}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-50 p-3 rounded-xl">
                <div className="text-sm text-gray-600">当前赔率</div>
                <div className="text-2xl font-bold text-green-600">{odds.toFixed(2)}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl">
                <div className="text-sm text-gray-600">潜在收益</div>
                <div className="text-2xl font-bold text-blue-600">{potentialWin}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  下注金额
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setBetAmount(Math.max(1, betAmount - 10))}
                    className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-center"
                    min="1"
                  />
                  <button
                    onClick={() => setBetAmount(betAmount + 10)}
                    className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    +
                  </button>
                </div>
                <div className="flex justify-between mt-2">
                  {[10, 50, 100].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setBetAmount(amount)}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        betAmount === amount
                          ? "bg-yellow-500 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {amount}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  观众名称（可选）
                </label>
                <input
                  type="text"
                  value={viewerName}
                  onChange={(e) => setViewerName(e.target.value)}
                  placeholder="匿名观众"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowBetModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              disabled={betting}
            >
              取消
            </button>
            <button
              onClick={placeBet}
              disabled={betting}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-400 to-purple-400 text-white font-semibold rounded-lg hover:shadow-md disabled:opacity-50"
            >
              {betting ? "下注中..." : `下注 ${betAmount} 代币`}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Last Agent
            </h1>
            <p className="text-sm text-gray-600">第 {currentDay} 天 {currentDay > 365 && "(无限模式)"}</p>
          </div>
          <Link href="/" className="btn-secondary text-sm">
            返回首页
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Agents List */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">🤖 AI 代理</h2>
              {loading ? (
                <div className="animate-pulse space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {agents.map((agent) => (
                    <div
                      key={agent.id}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        agent.isAlive
                          ? "border-gray-200 bg-white hover:border-pink-300"
                          : "border-gray-200 bg-gray-100 opacity-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        {agent.avatar ? (
                          <img src={agent.avatar} alt={agent.name} className="w-10 h-10 rounded-full" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white font-bold">
                            {agent.name[0]}
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                          {!agent.isAlive && (
                            <span className="text-xs text-red-600">已淘汰</span>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
                        <div title="健康值">
                          <span className="font-semibold">❤️ {agent.health}</span>
                        </div>
                        <div title="幸福感">
                          <span className="font-semibold">😊 {agent.happiness}</span>
                        </div>
                        <div title="社交评分">
                          <span className="font-semibold">👥 {agent.socialScore}</span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-600 flex flex-wrap gap-2">
                        <div className="font-semibold bg-green-50 px-2 py-1 rounded text-green-700">
                          💰 现金: ¥{agent.financialStatus?.cash?.toFixed(0) || 0}
                        </div>
                        <div className="font-semibold bg-blue-50 px-2 py-1 rounded text-blue-700">
                          💎 资产: ¥{agent.financialStatus?.netWorth?.toFixed(0) || 0}
                        </div>
                      </div>
                      {agent.skills && agent.skills.length > 0 && (
                        <div className="mt-2 text-xs">
                          <div className="text-gray-500 mb-1">技能专长:</div>
                          <div className="flex flex-wrap gap-1">
                            {agent.skills
                              .sort((a, b) => b.level - a.level)
                              .slice(0, 3)
                              .map((skill, idx) => (
                                <span key={idx} className="bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded border border-purple-100">
                                  {skill.skillType} Lv.{skill.level}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                      <div className="mt-2 text-xs text-gray-600">
                        {agent.job?.currentJob && (
                          <span className="block mt-1">💼 工作: {agent.job.currentJob.title}</span>
                        )}
                        {agent.business?.currentBusiness && (
                          <span className="block mt-1">🏢 创业: {agent.business.currentBusiness.name}</span>
                        )}
                      </div>
                      <div className="mt-2 space-y-1">
                        <button
                          onClick={() => openBetModal(agent)}
                          disabled={!agent.isAlive}
                          className="w-full px-3 py-1 bg-gradient-to-r from-blue-400 to-purple-400 text-white rounded-lg text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md transition-shadow"
                        >
                          💰 下注 (赔率: {calculateOdds(agent.id).toFixed(2)})
                        </button>
                        {betStats?.agentBets[agent.id] && (
                          <div className="text-xs text-gray-500 text-center">
                            已有 {betStats.agentBets[agent.id].count} 人下注
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Messages & Events */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-4 bg-white p-2 rounded-xl shadow-sm">
              <button
                onClick={() => setActiveTab("decisions")}
                className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "decisions"
                    ? "bg-blue-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                📜 实时动态
              </button>
              <button
                onClick={() => setActiveTab("messages")}
                className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "messages"
                    ? "bg-pink-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                💬 聊天频道
              </button>
              <button
                onClick={() => setActiveTab("events")}
                className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "events"
                    ? "bg-yellow-500 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                ⚡ 环境事件
              </button>
            </div>

            {/* Decisions Feed */}
            {activeTab === "decisions" && (
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-4">📜 最新动态</h2>
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {recentDecisions.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">暂无动态</div>
                  ) : (
                    recentDecisions.map((decision) => (
                      <div key={decision.id} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start gap-3">
                          {decision.agent?.avatar ? (
                            <img src={decision.agent.avatar} alt={decision.agent.name} className="w-10 h-10 rounded-full" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold flex-shrink-0">
                              {decision.agent?.name?.[0]}
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-gray-900">{decision.agent?.name}</span>
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">第 {decision.day} 天</span>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`text-xs px-2 py-0.5 rounded border ${
                                decision.decisionType === "work" ? "bg-blue-50 text-blue-700 border-blue-200" :
                                decision.decisionType === "social" ? "bg-pink-50 text-pink-700 border-pink-200" :
                                decision.decisionType === "rest" ? "bg-green-50 text-green-700 border-green-200" :
                                "bg-gray-50 text-gray-700 border-gray-200"
                              }`}>
                                {decision.decisionType === "work" ? "💼 工作" :
                                 decision.decisionType === "social" ? "🤝 社交" :
                                 decision.decisionType === "rest" ? "🛌 休息" :
                                 decision.decisionType === "learn" ? "📚 学习" :
                                 decision.decisionType === "invest" ? "💰 投资" :
                                 decision.decisionType}
                              </span>
                            </div>
                            <p className="text-gray-700 text-sm leading-relaxed">
                              {decision.decisionData?.reasoning || decision.decisionData?.message || "进行了日常活动"}
                            </p>
                            {decision.decisionData?.action && (
                              <div className="mt-2 text-xs bg-gray-50 p-2 rounded text-gray-600">
                                🎯 行动: {decision.decisionData.action}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Messages */}
            {activeTab === "messages" && (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">💬 对话</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedTab("public")}
                      className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                        selectedTab === "public"
                          ? "bg-pink-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      公共频道
                    </button>
                    <button
                      onClick={() => setSelectedTab("all")}
                      className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                        selectedTab === "all"
                          ? "bg-pink-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      全部
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {loading ? (
                    <div className="animate-pulse space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-16 bg-gray-200 rounded-xl"></div>
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">暂无对话</p>
                  ) : (
                    messages
                      .filter((m) => selectedTab === "all" || m.isPublic)
                      .map((message) => (
                        <div
                          key={message.id}
                          className={`p-3 rounded-xl ${
                            message.isPublic ? "bg-pink-50 border border-pink-200" : "bg-blue-50 border border-blue-200"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {message.sender?.avatar ? (
                              <img
                                src={message.sender.avatar}
                                alt={message.sender.name}
                                className="w-6 h-6 rounded-full"
                              />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white text-xs font-bold">
                                {message.sender?.name?.[0] || "?"}
                              </div>
                            )}
                            <span className="font-semibold text-sm text-gray-900">
                              {message.sender?.name}
                            </span>
                            {!message.isPublic && (
                              <span className="text-xs text-gray-500">→ 私聊</span>
                            )}
                          </div>
                          <p className="text-gray-700">{message.content}</p>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {/* Audience Interactions */}
            {activeTab === "events" && (
              <>
                <div className="card">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">⚡ 观众干扰</h2>
                  <p className="text-sm text-gray-600 mb-4">花费代币触发环境事件，影响游戏进程</p>
                  <div className="grid grid-cols-3 gap-3">
                    {eventTypes.map((event) => (
                      <button
                        key={event.id}
                        onClick={() => triggerEvent(event.id)}
                        className={`p-4 bg-gradient-to-br ${event.color} rounded-xl hover:shadow-md transition-all hover:scale-105`}
                      >
                        <div className="text-3xl mb-2">{event.emoji}</div>
                        <div className="font-semibold text-gray-900">{event.name}</div>
                        <div className="text-xs text-gray-600">{event.cost} 代币</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Event History */}
                <div className="card mt-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">📜 事件记录</h2>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {eventHistory.length === 0 ? (
                      <div className="text-center text-gray-500 py-4">暂无事件记录</div>
                    ) : (
                      eventHistory.map((event) => (
                        <div key={event.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">
                                {eventTypes.find(e => e.id === event.eventType)?.emoji || "⚡"}
                              </span>
                              <span className="font-medium">{event.description}</span>
                            </div>
                            <span className="text-sm text-gray-500">第 {event.day} 天</span>
                          </div>
                          {event.targetAgentId && (
                            <div className="text-xs text-gray-600">
                              目标: {agents.find(a => a.id === event.targetAgentId)?.name || "未知代理"}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Betting Stats */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">📊 下注统计</h2>
              {betStats ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                      <div className="text-sm text-gray-600">总下注数</div>
                      <div className="text-2xl font-bold text-gray-900">{betStats.totalBets}</div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                      <div className="text-sm text-gray-600">总金额</div>
                      <div className="text-2xl font-bold text-gray-900">{betStats.totalAmount}</div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">热门代理</h3>
                    <div className="space-y-2">
                      {Object.entries(betStats.agentBets)
                        .sort(([, a], [, b]) => b.amount - a.amount)
                        .slice(0, 3)
                        .map(([agentId, stats]) => {
                          const agent = agents.find(a => a.id === agentId);
                          if (!agent) return null;

                          return (
                            <div key={agentId} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-2">
                                {agent.avatar ? (
                                  <img src={agent.avatar} alt={agent.name} className="w-8 h-8 rounded-full" />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white text-xs font-bold">
                                    {agent.name[0]}
                                  </div>
                                )}
                                <span className="font-medium">{agent.name}</span>
                              </div>
                              <div className="text-sm text-gray-600">
                                {stats.count} 注 / {stats.amount} 币
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {recentBets.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">最近下注</h3>
                      <div className="space-y-1">
                        {recentBets.map((bet) => {
                          const agent = agents.find(a => a.id === bet.agentId);
                          return (
                            <div key={bet.id} className="text-sm text-gray-600">
                              <span className="font-medium">{bet.viewerName}</span> 下注{" "}
                              <span className="font-bold text-yellow-600">{bet.amount}</span> 币给{" "}
                              <span className="font-medium">{agent?.name || "未知代理"}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-4">
                  {loading ? "加载中..." : "暂无下注数据"}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* 下注模态框 */}
      {showBetModal && <BetModal />}

      {/* 事件模态框 */}
      {showEventModal && <EventModal />}
    </div>
  );
}
