"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Agent {
  id: string;
  name: string;
  avatar: string | null;
  personality: string;
  health: number;
  resources: number;
  socialScore: number;
  isAlive: boolean;
  day: number;
  createdAt: string;
}

export default function MyAgentPage() {
  const router = useRouter();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);

  const [decisions, setDecisions] = useState<any[]>([]);

  useEffect(() => {
    fetchAgent();
  }, []);

  async function fetchAgent() {
    try {
      const res = await fetch("/api/agent/my-agent");
      const data = await res.json();

      if (data.code === -1) {
        router.push("/game/create-agent");
        return;
      }

      if (data.code === 0) {
        setAgent(data.data);
        fetchAgentHistory(data.data.id);
      }
    } catch (error) {
      console.error("Failed to fetch agent:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAgentHistory(agentId: string) {
    try {
      const res = await fetch(`/api/game/decisions?agentId=${agentId}&limit=10`);
      const data = await res.json();
      if (data.code === 0) {
        setDecisions(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch agent history:", error);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50 flex items-center justify-center">
        <div className="card text-center">
          <p className="text-gray-600 mb-4">未找到 AI 代理</p>
          <Link href="/game/create-agent" className="btn-primary">
            创建代理
          </Link>
        </div>
      </div>
    );
  }

  const personalityTraits = JSON.parse(agent.personality || "[]");
  const totalScore = agent.health + agent.resources + agent.socialScore;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <Link href="/" className="text-gray-600 hover:text-gray-900 inline-flex items-center gap-2 mb-8">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回首页
        </Link>

        {/* Agent Profile */}
        <div className="card mb-6">
          <div className="flex items-center gap-6 mb-6">
            {agent.avatar ? (
              <img
                src={agent.avatar}
                alt={agent.name}
                className="w-24 h-24 rounded-full border-4 border-pink-200"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white text-4xl font-bold">
                {agent.name[0]}
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{agent.name}</h1>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  agent.isAlive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {agent.isAlive ? "存活中" : "已淘汰"}
                </span>
                <span className="text-gray-600">第 {agent.day} 天</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-red-600">{agent.health}</div>
              <div className="text-sm text-gray-600">健康值</div>
            </div>
            <div className="bg-yellow-50 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-yellow-600">{agent.resources}</div>
              <div className="text-sm text-gray-600">资源</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-blue-600">{agent.socialScore}</div>
              <div className="text-sm text-gray-600">社交关系</div>
            </div>
            <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-pink-600">{totalScore}</div>
              <div className="text-sm text-gray-600">综合评分</div>
            </div>
          </div>

          {/* Progress Bars */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">健康值</span>
                <span className="font-semibold">{agent.health}/100</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-500"
                  style={{ width: `${agent.health}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">资源</span>
                <span className="font-semibold">{agent.resources}/100</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-500"
                  style={{ width: `${agent.resources}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">社交关系</span>
                <span className="font-semibold">{agent.socialScore}/100</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500"
                  style={{ width: `${agent.socialScore}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Personality */}
        {personalityTraits.length > 0 && (
          <div className="card mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">🎭 性格特征</h2>
            <p className="text-gray-600 mb-3">基于你的 SecondMe 兴趣标签生成</p>
            <div className="flex flex-wrap gap-2">
              {personalityTraits.map((trait: any) => (
                <span
                  key={trait.id}
                  className="px-4 py-2 bg-gradient-to-r from-pink-100 to-orange-100 text-gray-700 rounded-full"
                >
                  {trait.icon} {trait.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">🎮 观看游戏</h2>
          <p className="text-gray-600 mb-4">
            你的 AI 代理正在自主决策，前往观看页面查看实时动态
          </p>
          <Link href="/game/watch" className="btn-primary inline-block">
            前往观看
          </Link>
        </div>

        {/* Recent Activity */}
        {decisions.length > 0 && (
          <div className="card mt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">📅 最近活动</h2>
            <div className="space-y-4">
              {decisions.map((decision) => (
                <div key={decision.id} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded border ${
                        decision.decisionType === "work" ? "bg-blue-50 text-blue-700 border-blue-200" :
                        decision.decisionType === "social" ? "bg-pink-50 text-pink-700 border-pink-200" :
                        "bg-gray-50 text-gray-700 border-gray-200"
                      }`}>
                        {decision.decisionType}
                      </span>
                      <span className="text-sm text-gray-500">第 {decision.day} 天</span>
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm">
                    {decision.decisionData?.reasoning || decision.decisionData?.message || "无详细记录"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
