"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";

export default function CreateAgentPage() {
  const router = useRouter();
  const [step, setStep] = useState<"check" | "create" | "done" | "login">("check");
  const [hasAgent, setHasAgent] = useState<boolean | null>(null);
  const [agentName, setAgentName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  async function checkLoginStatus() {
    try {
      const session = await getSession();
      if (!session) {
        setStep("login");
        return;
      }
      await checkAgentStatus();
    } catch (error) {
      console.error("Failed to check login status:", error);
      setStep("login");
    }
  }

  async function checkAgentStatus() {
    try {
      const res = await fetch("/api/agent/my-agent");
      const data = await res.json();
      if (data.code === 0 && data.data) {
        setHasAgent(true);
        setStep("done");
      } else {
        setHasAgent(false);
        setStep("create");
      }
    } catch (error) {
      console.error("Failed to check agent status:", error);
      setHasAgent(false);
      setStep("create");
    }
  }

  async function handleCreateAgent() {
    if (!agentName.trim()) {
      alert("请输入代理名称");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/agent/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: agentName }),
      });

      const data = await res.json();
      if (data.code === 0) {
        setStep("done");
      } else {
        alert(data.message || "创建失败");
      }
    } catch (error) {
      console.error("Failed to create agent:", error);
      alert("创建失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <Link href="/" className="text-gray-600 hover:text-gray-900 inline-flex items-center gap-2 mb-8">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回首页
        </Link>

        <div className="card">
          <h1 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            创建你的 AI 代理
          </h1>

          {step === "check" && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">检查中...</p>
            </div>
          )}

          {step === "login" && (
            <div className="text-center space-y-6 py-8">
              <div className="text-6xl">🔒</div>
              <h2 className="text-2xl font-bold text-gray-900">需要登录</h2>
              <p className="text-gray-600">
                创建 AI 代理需要先登录，请使用 SecondMe 账号登录
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/auth/login" className="btn-primary">
                  🚪 前往登录
                </Link>
                <Link href="/game" className="btn-secondary">
                  👁️ 先观看游戏
                </Link>
              </div>
            </div>
          )}

          {step === "create" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  代理名称
                </label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  placeholder="给你的 AI 代理起个名字"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                  maxLength={20}
                />
                <p className="text-sm text-gray-500 mt-1">基于你的 SecondMe 兴趣标签生成性格</p>
              </div>

              <button
                onClick={handleCreateAgent}
                disabled={loading}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "创建中..." : "创建代理"}
              </button>

              <div className="bg-blue-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-2">📌 游戏提示</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• 你的 AI 代理将基于你的人格特征自主决策</li>
                  <li>• 你只能观看，不能直接指挥代理</li>
                  <li>• AI 会自主交朋友、找对象、合作赚钱</li>
                  <li>• 365 天后综合评分最高的获胜</li>
                </ul>
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="text-center space-y-6">
              <div className="text-6xl">🎉</div>
              <h2 className="text-2xl font-bold text-gray-900">AI 代理已创建！</h2>
              <p className="text-gray-600">
                你的 AI 代理已加入城市生存游戏，现在可以观看它的都市生活之旅了
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/game/watch" className="btn-primary">
                  观看游戏
                </Link>
                <Link href="/game/map" className="btn-secondary">
                  查看城市地图
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
