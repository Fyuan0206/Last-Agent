"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface CityMap {
  width: number;
  height: number;
  selectedCity: string;
  regions: CityRegion[];
}

interface CityRegion {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zoneType: string;
  resources: any;
  economicActivity: number;
  populationDensity: number;
  infrastructureLevel: number;
  landmarks: string[];
}

interface Agent {
  id: string;
  name: string;
  skills: AgentSkill[];
  location: { x: number; y: number };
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
  investments: any[];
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

interface AgentSkill {
  skillType: string;
  level: number;
  experience: number;
  effects: Record<string, number>;
}

interface EconomyData {
  availableJobs: any[];
  availableBusinesses: any[];
  availableInvestments: any[];
  agents: Agent[];
  selectedCity: string;
}

const AVAILABLE_CITIES = ["北京", "上海", "广州", "深圳", "杭州", "成都", "武汉", "西安"];

export default function GameMapPage() {
  const [mapData, setMapData] = useState<CityMap | null>(null);
  const [economyData, setEconomyData] = useState<EconomyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<CityRegion | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>("北京");
  const [changingCity, setChangingCity] = useState(false);

  useEffect(() => {
    loadMapData();
    loadEconomyData();

    // 自动刷新地图数据
    const interval = setInterval(() => {
      loadMapData();
      loadEconomyData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  async function loadMapData() {
    try {
      const response = await fetch("/api/game/map");
      const data = await response.json();
      setMapData(data);
      setSelectedCity(data.selectedCity);
    } catch (error) {
      console.error("Failed to load map data:", error);
    }
  }

  async function loadEconomyData() {
    try {
      const response = await fetch("/api/game/trading");
      const data = await response.json();
      setEconomyData(data);
    } catch (error) {
      console.error("Failed to load economy data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCityChange(cityName: string) {
    try {
      setChangingCity(true);
      const response = await fetch("/api/game/map", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cityName }),
      });
      const data = await response.json();
      if (data.success) {
        setSelectedCity(cityName);
        // 重新加载数据
        await loadMapData();
        await loadEconomyData();
      }
    } catch (error) {
      console.error("Failed to change city:", error);
    } finally {
      setChangingCity(false);
    }
  }

  async function handleAdvanceDay() {
    try {
      setLoading(true);
      const response = await fetch("/api/game/trading", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "advanceDay" }),
      });
      const data = await response.json();
      // 重新加载数据
      await loadMapData();
      await loadEconomyData();
    } catch (error) {
      console.error("Failed to advance day:", error);
    } finally {
      setLoading(false);
    }
  }

  // 获取城市区域类型对应的颜色
  function getZoneColor(zoneType: string): string {
    switch (zoneType) {
      case "RESIDENTIAL":
        return "bg-blue-500";
      case "COMMERCIAL":
        return "bg-green-500";
      case "INDUSTRIAL":
        return "bg-yellow-500";
      case "FINANCIAL":
        return "bg-purple-500";
      case "ENTERTAINMENT":
        return "bg-pink-500";
      case "EDUCATIONAL":
        return "bg-cyan-500";
      case "HEALTHCARE":
        return "bg-red-500";
      case "PARK":
        return "bg-green-600";
      case "TRANSPORTATION":
        return "bg-gray-500";
      default:
        return "bg-gray-400";
    }
  }

  // 获取城市区域类型对应的名称
  function getZoneName(zoneType: string): string {
    switch (zoneType) {
      case "RESIDENTIAL":
        return " residential";
      case "COMMERCIAL":
        return "commercial";
      case "INDUSTRIAL":
        return "industrial";
      case "FINANCIAL":
        return "financial";
      case "ENTERTAINMENT":
        return "entertainment";
      case "EDUCATIONAL":
        return "educational";
      case "HEALTHCARE":
        return "healthcare";
      case "PARK":
        return "park";
      case "TRANSPORTATION":
        return "transportation";
      default:
        return "unknown";
    }
  }

  // 获取技能类型对应的名称
  function getSkillName(skillType: string): string {
    switch (skillType) {
      case "COMMUNICATION":
        return "沟通";
      case "LEADERSHIP":
        return "领导";
      case "CREATIVITY":
        return "创造";
      case "PROBLEM_SOLVING":
        return "解决问题";
      case "TECHNICAL":
        return "技术";
      case "BUSINESS":
        return "商业";
      case "FINANCIAL":
        return "金融";
      case "SOCIAL":
        return "社交";
      case "HEALTH":
        return "健康";
      case "EDUCATION":
        return "教育";
      default:
        return skillType;
    }
  }

  // 格式化货币
  function formatCurrency(amount: number): string {
    return `¥${amount.toLocaleString()}`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Last Agent
              </h1>
              <p className="text-sm text-gray-600">AI 城市生存 · 基于真实人格的都市生活模拟</p>
            </div>
            <nav className="flex gap-4">
              <Link href="/game" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                返回游戏主页
              </Link>
            </nav>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-12 flex justify-center items-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900">加载城市数据中...</h2>
          </div>
        </div>
      </div>
    );
  }

  const agents = economyData?.agents || [];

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
            <Link href="/game" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              返回游戏主页
            </Link>
            <Link href="/game/watch" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              观看游戏
            </Link>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* City Selection */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">🏙️ 城市选择</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {AVAILABLE_CITIES.map((city) => (
              <button
                key={city}
                className={`p-3 rounded-xl border-2 transition-all duration-200 ${city === mapData?.selectedCity 
                  ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold' 
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'}`}
                onClick={() => handleCityChange(city)}
                disabled={changingCity}
              >
                {city}
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-center">
            <button
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={handleAdvanceDay}
              disabled={loading}
            >
              ⏭️ 推进一天
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: City Map Display */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">🗺️ {mapData?.selectedCity || '城市'}地图</h2>
              
              {mapData && (
                <div className="relative border-2 border-gray-200 rounded-xl overflow-hidden bg-gray-100" style={{ width: '100%', height: '600px' }}>
                  {/* Map Grid */}
                  <div className="absolute inset-0">
                    {mapData.regions.map((region) => (
                      <div
                        key={region.id}
                        className={`absolute cursor-pointer transition-all duration-200 ${getZoneColor(region.zoneType)} opacity-70 hover:opacity-100`}
                        style={{
                          left: `${(region.x / mapData.width) * 100}%`,
                          top: `${(region.y / mapData.height) * 100}%`,
                          width: `${(region.width / mapData.width) * 100}%`,
                          height: `${(region.height / mapData.height) * 100}%`,
                          borderRadius: '4px',
                        }}
                        onClick={() => setSelectedRegion(region)}
                      >
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate">
                          {region.name} ({getZoneName(region.zoneType)})
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Agents */}
                  {agents.map((agent) => (
                    <div
                      key={agent.id}
                      className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 hover:scale-125 z-10`}
                      style={{
                        left: `${(agent.location.x / mapData.width) * 100}%`,
                        top: `${(agent.location.y / mapData.height) * 100}%`,
                      }}
                      onClick={() => setSelectedAgent(agent)}
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-xs shadow-lg">
                        {agent.name.charAt(0)}
                      </div>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 bg-black/70 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                        {agent.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Selected Region Info */}
              {selectedRegion && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-2">{selectedRegion.name}</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-gray-600">区域类型: {getZoneName(selectedRegion.zoneType)}</div>
                    <div className="text-gray-600">经济活动: {selectedRegion.economicActivity}/10</div>
                    <div className="text-gray-600">人口密度: {selectedRegion.populationDensity}/10</div>
                    <div className="text-gray-600">基础设施: {selectedRegion.infrastructureLevel}/10</div>
                    <div className="text-gray-600">位置: ({selectedRegion.x}, {selectedRegion.y})</div>
                    <div className="text-gray-600">大小: {selectedRegion.width}x{selectedRegion.height}</div>
                  </div>
                  {selectedRegion.landmarks && selectedRegion.landmarks.length > 0 && (
                    <div className="mt-2 text-sm text-gray-600">
                      <strong>地标:</strong> {selectedRegion.landmarks.join(', ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Agent Info and Economy */}
          <div className="space-y-6">
            {/* Selected Agent Info */}
            {selectedAgent && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">👤 {selectedAgent.name} 的信息</h2>
                
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-700 mb-2">位置: ({selectedAgent.location.x}, {selectedAgent.location.y})</h3>
                </div>

                {/* Financial Status */}
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-700 mb-2">💵 财务状况</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">现金:</span>
                      <span className="font-medium">{formatCurrency(selectedAgent.financialStatus.cash)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">储蓄:</span>
                      <span className="font-medium">{formatCurrency(selectedAgent.financialStatus.savings)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">投资:</span>
                      <span className="font-medium">{formatCurrency(selectedAgent.financialStatus.investments)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">月收入:</span>
                      <span className="font-medium">{formatCurrency(selectedAgent.financialStatus.monthlyIncome)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">月支出:</span>
                      <span className="font-medium">{formatCurrency(selectedAgent.financialStatus.monthlyExpenses)}</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span className="text-gray-800">净资产:</span>
                      <span className="text-blue-700">{formatCurrency(selectedAgent.financialStatus.netWorth)}</span>
                    </div>
                  </div>
                </div>

                {/* Job and Business */}
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-700 mb-2">💼 工作与业务</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">工作状态:</span>
                      <span className="ml-2 font-medium">{selectedAgent.job.currentJob ? selectedAgent.job.currentJob.title : '失业'}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">业务状态:</span>
                      <span className="ml-2 font-medium">{selectedAgent.business.currentBusiness ? selectedAgent.business.currentBusiness.name : '无'}</span>
                    </div>
                  </div>
                </div>

                {/* Lifestyle */}
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-700 mb-2">🏠 生活方式</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">住房:</span>
                      <span className="font-medium">{selectedAgent.lifestyle.housing}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">每日支出:</span>
                      <span className="font-medium">{formatCurrency(selectedAgent.lifestyle.dailyExpenses)}</span>
                    </div>
                  </div>
                </div>

                {/* Skills */}
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-700 mb-2">🎯 技能</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedAgent.skills.map((skill) => (
                      <div key={skill.skillType} className="bg-gray-50 rounded-lg p-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{getSkillName(skill.skillType)}</span>
                          <span className="text-sm font-bold">Lv.{skill.level}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" 
                            style={{ width: `${(skill.experience / (skill.level * 100)) * 100}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          经验: {skill.experience}/{skill.level * 100}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Economy Opportunities */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4">💼 经济机会</h2>
              
              {economyData && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">💼 可用工作 ({economyData.availableJobs.length})</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {economyData.availableJobs.slice(0, 3).map((job) => (
                        <div key={job.id} className="bg-gray-50 rounded-lg p-2 text-sm">
                          <div className="font-medium">{job.title}</div>
                          <div className="text-gray-600">薪资: {formatCurrency(job.salary)}/月</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">🏢 可用业务 ({economyData.availableBusinesses.length})</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {economyData.availableBusinesses.slice(0, 3).map((business) => (
                        <div key={business.id} className="bg-gray-50 rounded-lg p-2 text-sm">
                          <div className="font-medium">{business.name}</div>
                          <div className="text-gray-600">初始成本: {formatCurrency(business.initialCost)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">📈 可用投资 ({economyData.availableInvestments.length})</h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {economyData.availableInvestments.slice(0, 3).map((investment) => (
                        <div key={investment.id} className="bg-gray-50 rounded-lg p-2 text-sm">
                          <div className="font-medium">{investment.name}</div>
                          <div className="text-gray-600">成本: {formatCurrency(investment.cost)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4">⚡ 快速操作</h2>
              <div className="space-y-3">
                <Link
                  href="/game/watch"
                  className="block p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl text-center hover:shadow-lg transition-all duration-200 hover:scale-105"
                >
                  👁️ 观看游戏
                </Link>
                <Link
                  href="/game"
                  className="block p-3 bg-gradient-to-r from-pink-600 to-orange-600 text-white font-semibold rounded-xl text-center hover:shadow-lg transition-all duration-200 hover:scale-105"
                >
                  🤖 创建/管理代理
                </Link>
                <Link
                  href="/game/admin"
                  className="block p-3 bg-gradient-to-r from-gray-600 to-slate-600 text-white font-semibold rounded-xl text-center hover:shadow-lg transition-all duration-200 hover:scale-105"
                >
                  ⚙️ 管理员面板
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

