import { PrismaClient } from "@prisma/client";
import { secondMeAct, secondMeChat } from "./secondme-integration";
import { CityMap, CityZoneType, CityRegion, CityResourceType, generateCityMap, AVAILABLE_CITIES, BUSINESS_OPPORTUNITIES, INVESTMENT_OPPORTUNITIES } from "./game/map";
import { LifeSkillManager, LifeSkillEffectCalculator, LifeSkillType } from "./game/skills";
import { EconomyManager, Job, JobType, JobStatus, Business, BusinessStatus, Investment, InvestmentStatus } from "./game/economy";
import { SocialManager, Relationship, RelationshipType, SocialActivity, SocialActivityType, Collaboration, CollaborationType } from "./game/social";

const prisma = new PrismaClient();

export interface GameState {
  currentDay: number;
  totalDays: number;
  isGameActive: boolean;
  agents: AgentState[];
  events: GameEvent[];
  cityMap: CityMap;
  skillManager: LifeSkillManager;
  economyManager: EconomyManager;
  socialManager: SocialManager;
  selectedCity: string;
}

export interface AgentState {
  id: string;
  name: string;
  health: number;
  happiness: number;
  socialScore: number;
  isAlive: boolean;
  day: number;
  personality: string;
  location: { x: number; y: number };
  discoveredRegions: string[];
  // 财务信息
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
  // 工作信息
  job: {
    status: JobStatus;
    currentJob: Job | null;
    jobHistory: Job[];
  };
  // 业务信息
  business: {
    status: BusinessStatus;
    currentBusiness: Business | null;
    businessHistory: Business[];
  };
  // 投资信息
  investments: Investment[];
  // 技能信息
  skills: AgentSkill[];
  // 社交信息
  social: {
    relationships: Relationship[];
    activities: SocialActivity[];
    collaborations: Collaboration[];
    popularity: number;
    reputation: number;
  };
  // 生活信息
  lifestyle: {
    housing: string;
    dailyExpenses: number;
    hobbies: string[];
    routines: string[];
  };
}

export interface AgentSkill {
  skillType: LifeSkillType;
  level: number;
  experience: number;
  effects: Record<string, number>;
}

export interface GameEvent {
  id: string;
  eventType: string;
  day: number;
  targetAgentId?: string;
  description: string;
  isActive: boolean;
}

export interface DecisionResult {
  agentId: string;
  decisionType: string;
  decisionData: any;
  day: number;
}

export class GameEngine {
  private static instance: GameEngine;
  private gameState: GameState | null = null;
  private isProcessing = false;
  private cityMap: CityMap;
  private skillManager: LifeSkillManager;
  private economyManager: EconomyManager;
  private socialManager: SocialManager;

  private constructor() {
    // 初始化游戏系统
    this.cityMap = generateCityMap("北京");
    this.skillManager = new LifeSkillManager();
    this.economyManager = new EconomyManager(10000, this.skillManager);
    this.socialManager = new SocialManager(this.skillManager, this.economyManager);
  }

  public static getInstance(): GameEngine {
    if (!GameEngine.instance) {
      GameEngine.instance = new GameEngine();
    }
    return GameEngine.instance;
  }

  /**
   * 初始化游戏状态
   */
  public async initializeGame(selectedCity: string = "北京"): Promise<GameState> {
    const agents = await prisma.agent.findMany({
      where: { isAlive: true },
    });

    const events = await prisma.event.findMany({
      where: { isActive: true },
      orderBy: { day: "asc" },
    });

    // 生成城市地图
    this.cityMap = generateCityMap(selectedCity);

    // 获取当前游戏天数（从存活的代理中取最大值）
    const currentDay = agents.length > 0
      ? Math.max(...agents.map(a => a.day))
      : 1;

    // 为每个代理初始化状态
    const initializedAgents = agents.map((agent, index) => {
      // 随机位置（城市中心）
      const x = 50 + Math.floor(Math.random() * 10);
      const y = 50 + Math.floor(Math.random() * 10);
      
      // 初始化基础技能
      const initialSkills = Object.values(LifeSkillType).map(skillType => ({
        skillType,
        level: 1,
        experience: 0,
        effects: {},
      }));

      return {
        id: agent.id,
        name: agent.name,
        health: agent.health || 100,
        happiness: agent.socialScore || 50,
        socialScore: agent.socialScore || 50,
        isAlive: agent.isAlive,
        day: agent.day,
        personality: agent.personality,
        location: { x, y },
        discoveredRegions: [],
        // 财务信息 - 初始10000元
        financialStatus: {
          cash: 10000,
          savings: 0,
          investments: 0,
          monthlyIncome: 0,
          monthlyExpenses: 0,
          netWorth: 10000,
          creditScore: 600,
          debt: 0,
        },
        // 工作信息
        job: {
          status: JobStatus.UNEMPLOYED,
          currentJob: null,
          jobHistory: [],
        },
        // 业务信息
        business: {
          status: BusinessStatus.NOT_STARTED,
          currentBusiness: null,
          businessHistory: [],
        },
        // 投资信息
        investments: [],
        // 技能信息
        skills: initialSkills,
        // 社交信息
        social: {
          relationships: [],
          activities: [],
          collaborations: [],
          popularity: 0,
          reputation: 0,
        },
        // 生活信息
        lifestyle: {
          housing: "无家可归",
          dailyExpenses: 100,
          hobbies: [],
          routines: [],
        },
      };
    });

    this.gameState = {
      currentDay,
      totalDays: -1, // -1 表示无限模式
      isGameActive: true,
      agents: initializedAgents,
      events: events.map(event => ({
        id: event.id,
        eventType: event.eventType,
        day: event.day,
        targetAgentId: event.targetAgentId || undefined,
        description: event.description,
        isActive: event.isActive,
      })),
      cityMap: this.cityMap,
      skillManager: this.skillManager,
      economyManager: this.economyManager,
      socialManager: this.socialManager,
      selectedCity,
    };

    return this.gameState;
  }

  /**
   * 推进游戏一天
   */
  public async advanceDay(): Promise<{
    decisions: DecisionResult[];
    events: GameEvent[];
    gameState: GameState;
  }> {
    if (this.isProcessing) {
      throw new Error("Game is already processing");
    }

    this.isProcessing = true;

    try {
      if (!this.gameState) {
        await this.initializeGame();
      }

      if (!this.gameState) {
        throw new Error("Failed to initialize game state");
      }

      // 检查游戏是否结束（无限模式下不检查）
      if (this.gameState.totalDays > 0 && this.gameState.currentDay >= this.gameState.totalDays) {
        this.gameState.isGameActive = false;
        return {
          decisions: [],
          events: [],
          gameState: this.gameState,
        };
      }

      // 增加天数
      this.gameState.currentDay++;

      const decisions: DecisionResult[] = [];
      const newEvents: GameEvent[] = [];

      // 处理每个存活的代理的决策
      for (const agent of this.gameState.agents.filter(a => a.isAlive)) {
        try {
          // 扣除每日基本开销
          this.deductDailyExpenses(agent);
          
          const decision = await this.makeAgentDecision(agent);
          decisions.push(decision);

          // 更新代理状态
          await this.updateAgentState(agent.id, decision);
        } catch (error) {
          console.error(`Error processing decision for agent ${agent.name}:`, error);
        }
      }

      // 处理当天的事件
      const todayEvents = this.gameState.events.filter(
        event => event.day === this.gameState!.currentDay && event.isActive
      );

      for (const event of todayEvents) {
        await this.processEvent(event);
        newEvents.push(event);
      }

      // 检查是否有代理死亡
      await this.checkAgentSurvival();

      // 更新游戏状态
      await this.saveGameState();

      return {
        decisions,
        events: newEvents,
        gameState: this.gameState,
      };
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * 扣除每日基本开销
   */
  private deductDailyExpenses(agent: AgentState): void {
    // 基本生活开销
    const foodCost = 80; // 每日饮食
    const entertainmentCost = 30; // 娱乐
    const housingCost = agent.lifestyle.housing === "无家可归" ? 0 : 200; // 房租
    
    const totalDailyCost = foodCost + entertainmentCost + housingCost;
    
    agent.financialStatus.cash -= totalDailyCost;
    agent.financialStatus.monthlyExpenses += totalDailyCost;
    agent.happiness -= 5; // 每天自然减少幸福感
    
    // 更新净资产
    agent.financialStatus.netWorth = 
      agent.financialStatus.cash + 
      agent.financialStatus.savings + 
      agent.financialStatus.investments - 
      agent.financialStatus.debt;
  }

  /**
   * AI代理做出决策
   */
  private async makeAgentDecision(agent: AgentState): Promise<DecisionResult> {
    // 获取代理的当前状态和关系
    const relationships = await prisma.relationship.findMany({
      where: { agentId: agent.id },
    });

    const otherAgents = this.gameState!.agents.filter(a => a.id !== agent.id && a.isAlive);

    // 获取当前位置的区域信息
    const currentRegion = this.cityMap.getRegionAt(agent.location.x, agent.location.y);
    
    // 检查可发现的相邻区域
    const nearbyRegions = this.cityMap.regions.filter(region => {
       const regionCenterX = region.x + region.width / 2;
       const regionCenterY = region.y + region.height / 2;
       const distance = Math.sqrt(
         Math.pow(regionCenterX - agent.location.x, 2) + 
         Math.pow(regionCenterY - agent.location.y, 2)
       );
       return distance <= 200; 
    });
    
    // 获取可用工作
    const availableJobs = this.economyManager.searchJobs();
    
    // 获取可用业务机会
    const availableBusinesses = BUSINESS_OPPORTUNITIES;
    
    // 获取可用投资
    const availableInvestments = INVESTMENT_OPPORTUNITIES;

    // 构建决策上下文
    const context = {
      agent: {
        name: agent.name,
        health: agent.health,
        happiness: agent.happiness,
        socialScore: agent.socialScore,
        personality: JSON.parse(agent.personality),
        financialStatus: agent.financialStatus,
        job: agent.job,
        business: agent.business,
        investments: agent.investments,
        skills: agent.skills,
        social: agent.social,
        lifestyle: agent.lifestyle,
        location: agent.location,
        discoveredRegions: agent.discoveredRegions,
      },
      game: {
        day: this.gameState!.currentDay,
        totalDays: this.gameState!.totalDays,
        aliveAgents: otherAgents.length,
        selectedCity: this.gameState!.selectedCity,
      },
      city: {
        currentRegion: currentRegion ? {
          id: currentRegion.id,
          name: currentRegion.name,
          zoneType: currentRegion.zoneType,
          resources: currentRegion.resources,
          economicActivity: currentRegion.averageIncome,
          populationDensity: currentRegion.populationDensity,
          infrastructureLevel: currentRegion.buildingLevel,
        } : null,
        nearbyRegions: nearbyRegions.map(region => ({
          id: region.id,
          name: region.name,
          zoneType: region.zoneType,
          resources: region.resources,
          economicActivity: region.averageIncome,
          distance: Math.sqrt(
            Math.pow(region.x - agent.location.x, 2) + 
            Math.pow(region.y - agent.location.y, 2)
          ),
        })),
      },
      economy: {
        availableJobs: availableJobs.map(job => ({
          id: job.id,
          title: job.title,
          salary: job.salary,
          requiredSkills: job.requirements,
          jobType: job.type,
        })),
        availableBusinesses: availableBusinesses.map(biz => ({
          id: biz.id,
          name: biz.name,
          initialCost: biz.initialCost,
          monthlyRevenue: biz.monthlyRevenue,
          monthlyExpenses: biz.monthlyExpense,
        })),
        availableInvestments: availableInvestments.map(inv => ({
          id: inv.id,
          name: inv.name,
          cost: inv.minimumInvestment,
          expectedReturn: inv.expectedReturn,
          riskLevel: inv.riskLevel,
        })),
      },
      social: {
        relationships: relationships.map(r => ({
          targetAgentId: r.targetAgentId,
          relationshipType: r.relationshipType,
          trustLevel: r.trustLevel,
        })),
        potentialPartners: otherAgents.map(a => ({
          id: a.id,
          name: a.name,
          financialStatus: a.financialStatus,
          skills: a.skills,
          social: a.social,
          location: a.location,
        })),
      },
    };

    // 使用 SecondMe act API 获取结构化决策
    const decisionData = await secondMeAct({
      context: JSON.stringify(context),
      prompt: `作为AI代理 ${agent.name}，在${this.gameState!.selectedCity}城市生存的第 ${this.gameState!.currentDay} 天。
      你的性格是：${agent.personality}。
      当前状态：
      - 健康：${agent.health}
      - 幸福感：${agent.happiness}
      - 现金：${agent.financialStatus.cash}
      - 技能：${agent.skills.map(s => `${s.skillType}(Lv${s.level})`).join(', ')}
      
      请根据你的性格和当前状态，自主决定今天的行动。你可以：
      1. 花钱：购买物品、娱乐、改善住房、享受美食（如果性格倾向享受或状态不佳）。
      2. 赚钱：找工作、打工、创业、经营业务（如果缺钱或性格上进）。
      3. 社交：与人交往、约会、合作（如果性格外向或需要人脉）。
      4. 提升：学习新技能、锻炼身体（如果追求自我完善）。
      5. 投资：理财、投资项目（如果资金充裕且性格稳健/冒险）。
      
      请做出最符合你当前人设和状态的一个决策。`,
      schema: {
        type: "object",
        properties: {
          action: {
            type: "string",
            enum: ["find_job", "start_business", "invest", "socialize", "improve_skill", "find_housing", "explore", "collaborate", "date", "rest"],
            description: "要执行的动作类型"
          },
          target: {
            type: "string",
            description: "目标代理ID（如果是社交、合作或约会类动作）"
          },
          jobId: {
            type: "string",
            description: "工作ID（如果是找工作）"
          },
          businessId: {
            type: "string",
            description: "业务ID（如果是创业）"
          },
          investmentId: {
            type: "string",
            description: "投资ID（如果是投资）"
          },
          skillType: {
            type: "string",
            description: "技能类型（如果是提升技能）"
          },
          housingType: {
            type: "string",
            description: "住房类型（如果是找住房）"
          },
          direction: {
            type: "string",
            enum: ["north", "south", "east", "west", "northeast", "northwest", "southeast", "southwest"],
            description: "移动方向（如果是探索）"
          },
          collaborationType: {
            type: "string",
            description: "合作类型（如果是合作）"
          },
          reasoning: {
            type: "string",
            description: "决策理由"
          }
        },
        required: ["action", "reasoning"]
      }
    });

    const decisionResult: DecisionResult = {
      agentId: agent.id,
      decisionType: decisionData.action,
      decisionData,
      day: this.gameState!.currentDay,
    };

    // 保存决策到数据库
    await prisma.decision.create({
      data: {
        agentId: agent.id,
        decisionType: decisionData.action,
        decisionData: JSON.stringify(decisionData),
        day: this.gameState!.currentDay,
      },
    });

    return decisionResult;
  }

  /**
   * 根据决策更新代理状态
   */
  private async updateAgentState(agentId: string, decision: DecisionResult): Promise<void> {
    const agent = this.gameState!.agents.find(a => a.id === agentId);
    if (!agent) return;

    const { action, target, jobId, businessId, investmentId, skillType, housingType, direction, collaborationType } = decision.decisionData;

    // 根据动作类型更新状态
    switch (action) {
      case "find_job":
        if (jobId) {
          const job = this.economyManager.searchJobs().find(j => j.id === jobId);
          if (job) {
            agent.job.currentJob = job;
            agent.job.status = JobStatus.EMPLOYED;
            agent.job.jobHistory.push(job);
            agent.financialStatus.monthlyIncome = job.salary;
            agent.happiness += 10;
            agent.socialScore += 5;
            
            // 增加相关技能经验
            for (const [skill, level] of Object.entries(job.requirements.skills)) {
              this.updateSkillExperience(agent, skill as LifeSkillType, 15);
            }
          }
        }
        break;

      case "start_business":
        if (businessId) {
          const business = BUSINESS_OPPORTUNITIES.find(b => b.id === businessId);
          if (business && agent.financialStatus.cash >= business.initialCost) {
            agent.business.currentBusiness = {
              id: business.id,
              name: business.name,
              type: business.name,
              status: BusinessStatus.OPERATING,
              initialCost: business.initialCost,
              monthlyRevenue: business.monthlyRevenue,
              monthlyExpenses: business.monthlyExpense,
              profit: business.monthlyRevenue - business.monthlyExpense,
              employees: 1,
              level: 1,
              riskLevel: business.riskLevel,
              requiredSkills: business.requiredSkills,
              startDate: new Date(),
              lastUpdated: new Date()
            };
            agent.business.status = BusinessStatus.OPERATING;
            agent.business.businessHistory.push(agent.business.currentBusiness);
            agent.financialStatus.cash -= business.initialCost;
            agent.financialStatus.monthlyIncome += business.monthlyRevenue - business.monthlyExpense;
            agent.happiness += 15;
            agent.socialScore += 10;
          }
        }
        break;

      case "invest":
        if (investmentId) {
          const investmentOpportunity = INVESTMENT_OPPORTUNITIES.find(i => i.id === investmentId);
          if (investmentOpportunity && agent.financialStatus.cash >= investmentOpportunity.minimumInvestment) {
            const investment: Investment = {
              id: `investment_${Date.now()}`,
              name: investmentOpportunity.name,
              type: investmentOpportunity.name,
              status: InvestmentStatus.HOLDING,
              amount: investmentOpportunity.minimumInvestment,
              currentValue: investmentOpportunity.minimumInvestment,
              returnRate: investmentOpportunity.expectedReturn,
              riskLevel: investmentOpportunity.riskLevel,
              purchaseDate: new Date(),
              lastUpdated: new Date()
            };
            agent.investments.push(investment);
            agent.financialStatus.cash -= investment.amount;
            agent.financialStatus.investments += investment.amount;
            agent.happiness += 5;
          }
        }
        break;

      case "socialize":
        if (target) {
          const targetAgent = this.gameState!.agents.find(a => a.id === target);
          if (targetAgent) {
            const relationship = this.socialManager.createOrUpdateRelationship(
              agent.id, 
              target, 
              RelationshipType.FRIEND,
              10
            );
            agent.social.relationships.push(relationship);
            agent.happiness += 15;
            agent.socialScore += 10;
            targetAgent.happiness += 10;
            targetAgent.socialScore += 5;
          }
        }
        break;

      case "improve_skill":
        if (skillType) {
          this.updateSkillExperience(agent, skillType as LifeSkillType, 25);
          agent.happiness += 5;
          agent.financialStatus.cash -= 50; // 技能提升成本
        }
        break;

      case "find_housing":
        if (housingType) {
          const housingCosts: Record<string, number> = {
            "无家可归": 0,
            "合租": 1500,
            "公寓": 3000,
            "别墅": 8000,
          };
          const cost = housingCosts[housingType] || 0;
          
          if (agent.financialStatus.cash >= cost) {
            agent.lifestyle.housing = housingType;
            agent.financialStatus.cash -= cost;
            agent.happiness += 20;
            agent.socialScore += 5;
          }
        }
        break;

      case "explore":
        if (direction) {
          // 根据方向移动
          const moveDistance = 5; // 每次移动的距离
          switch (direction) {
            case "north":
              agent.location.y = Math.max(0, agent.location.y - moveDistance);
              break;
            case "south":
              agent.location.y = Math.min(99, agent.location.y + moveDistance);
              break;
            case "east":
              agent.location.x = Math.min(99, agent.location.x + moveDistance);
              break;
            case "west":
              agent.location.x = Math.max(0, agent.location.x - moveDistance);
              break;
            case "northeast":
              agent.location.x = Math.min(99, agent.location.x + moveDistance);
              agent.location.y = Math.max(0, agent.location.y - moveDistance);
              break;
            case "northwest":
              agent.location.x = Math.max(0, agent.location.x - moveDistance);
              agent.location.y = Math.max(0, agent.location.y - moveDistance);
              break;
            case "southeast":
              agent.location.x = Math.min(99, agent.location.x + moveDistance);
              agent.location.y = Math.min(99, agent.location.y + moveDistance);
              break;
            case "southwest":
              agent.location.x = Math.max(0, agent.location.x - moveDistance);
              agent.location.y = Math.min(99, agent.location.y + moveDistance);
              break;
          }
          agent.happiness += 5; // 探索增加幸福感
        }
        break;

      case "collaborate":
        if (target && collaborationType) {
          const targetAgent = this.gameState!.agents.find(a => a.id === target);
          if (targetAgent) {
            const collaboration = this.socialManager.createCollaboration(
              agent.id,
              target,
              collaborationType as CollaborationType,
              "合作赚钱"
            );
            agent.social.collaborations.push(collaboration);
            agent.happiness += 10;
            agent.socialScore += 8;
            agent.financialStatus.cash += 500; // 合作收益
            targetAgent.happiness += 10;
            targetAgent.socialScore += 8;
            targetAgent.financialStatus.cash += 500;
          }
        }
        break;

      case "date":
        if (target) {
          const targetAgent = this.gameState!.agents.find(a => a.id === target);
          if (targetAgent) {
            const relationship = this.socialManager.createOrUpdateRelationship(
              agent.id, 
              target, 
              RelationshipType.ROMANTIC,
              20
            );
            agent.social.relationships.push(relationship);
            agent.happiness += 20;
            agent.socialScore += 15;
            targetAgent.happiness += 20;
            targetAgent.socialScore += 15;
          }
        }
        break;

      case "rest":
        agent.health = Math.min(100, agent.health + 20);
        agent.happiness = Math.min(100, agent.happiness + 10);
        break;
    }

    // 确保数值在合理范围内
    agent.health = Math.max(0, Math.min(100, agent.health));
    agent.happiness = Math.max(0, Math.min(100, agent.happiness));
    agent.socialScore = Math.max(0, Math.min(100, agent.socialScore));
    agent.financialStatus.cash = Math.max(0, agent.financialStatus.cash);

    // 更新数据库
    await prisma.agent.update({
      where: { id: agentId },
      data: {
        health: agent.health,
        socialScore: agent.socialScore,
        day: this.gameState!.currentDay,
      },
    });
  }

  /**
   * 更新代理技能经验
   */
  private updateSkillExperience(agent: AgentState, skillType: LifeSkillType, experience: number): void {
    const skill = agent.skills.find(s => s.skillType === skillType);
    if (skill) {
      skill.experience += experience;
      
      // 检查是否升级
      const requiredExperience = skill.level * 100;
      if (skill.experience >= requiredExperience) {
        skill.level += 1;
        skill.experience -= requiredExperience;
        // 技能升级效果
        const effects = this.skillManager.calculateSkillEffects(skillType, skill.level);
        skill.effects = effects;
        agent.happiness += 10; // 技能升级增加幸福感
      }
    }
  }

  /**
   * 处理事件
   */
  private async processEvent(event: GameEvent): Promise<void> {
    switch (event.eventType) {
      case "promotion":
        // 晋升事件：增加收入
        if (event.targetAgentId) {
          const agent = this.gameState!.agents.find(a => a.id === event.targetAgentId);
          if (agent && agent.isAlive && agent.job.currentJob) {
            agent.job.currentJob.salary *= 1.2; // 20% 加薪
            agent.financialStatus.monthlyIncome = agent.job.currentJob.salary;
            agent.happiness += 20;
            agent.socialScore += 10;
            await prisma.agent.update({
              where: { id: agent.id },
              data: { socialScore: agent.socialScore },
            });
          }
        }
        break;

      case "business_success":
        // 业务成功：增加收入
        if (event.targetAgentId) {
          const agent = this.gameState!.agents.find(a => a.id === event.targetAgentId);
          if (agent && agent.isAlive && agent.business.currentBusiness) {
            agent.business.currentBusiness.monthlyRevenue *= 1.15; // 15% 收入增长
            agent.financialStatus.monthlyIncome += agent.business.currentBusiness.monthlyRevenue - agent.business.currentBusiness.monthlyExpenses;
            agent.happiness += 25;
            agent.socialScore += 15;
          }
        }
        break;

      case "investment_return":
        // 投资回报：增加现金
        if (event.targetAgentId) {
          const agent = this.gameState!.agents.find(a => a.id === event.targetAgentId);
          if (agent && agent.isAlive) {
            const returnAmount = agent.financialStatus.investments * 0.05; // 5% 回报
            agent.financialStatus.cash += returnAmount;
            agent.happiness += 15;
          }
        }
        break;

      case "illness":
        // 疾病事件：减少健康
        if (event.targetAgentId) {
          const agent = this.gameState!.agents.find(a => a.id === event.targetAgentId);
          if (agent && agent.isAlive) {
            agent.health -= 30;
            agent.happiness -= 15;
            agent.financialStatus.cash -= 1000; // 医疗费用
            await prisma.agent.update({
              where: { id: agent.id },
              data: { health: agent.health },
            });
          }
        }
        break;
    }

    // 标记事件为已处理
    await prisma.event.update({
      where: { id: event.id },
      data: { isActive: false },
    });
  }

  /**
   * 检查代理生存状态
   */
  private async checkAgentSurvival(): Promise<void> {
    for (const agent of this.gameState!.agents) {
      if (agent.isAlive && (agent.health <= 0 || agent.financialStatus.cash <= -5000)) {
        agent.isAlive = false;

        await prisma.agent.update({
          where: { id: agent.id },
          data: { isAlive: false },
        });

        // 创建死亡事件
        await prisma.event.create({
          data: {
            eventType: "death",
            day: this.gameState!.currentDay,
            targetAgentId: agent.id,
            description: `${agent.name} 在城市生存中死亡`,
            isActive: true,
          },
        });
      }
    }
  }

  /**
   * 保存游戏状态
   */
  private async saveGameState(): Promise<void> {
    // 游戏状态主要存储在代理和事件表中
    // 这里可以添加额外的游戏状态存储逻辑
  }

  /**
   * 获取当前游戏状态
   */
  public getGameState(): GameState | null {
    return this.gameState;
  }

  /**
   * 重置游戏
   */
  public async resetGame(selectedCity: string = "北京"): Promise<void> {
    // 重置所有代理状态
    await prisma.agent.updateMany({
      data: {
        health: 100,
        socialScore: 50,
        isAlive: true,
        day: 1,
      },
    });

    // 清空所有事件
    await prisma.event.deleteMany({});

    // 清空所有决策
    await prisma.decision.deleteMany({});

    // 清空所有关系
    await prisma.relationship.deleteMany({});

    // 重置游戏状态
    this.gameState = null;
    await this.initializeGame(selectedCity);
  }

  /**
   * 选择城市
   */
  public async selectCity(cityName: string): Promise<GameState> {
    if (!AVAILABLE_CITIES.some(city => city.name === cityName)) {
      throw new Error(`City ${cityName} is not available`);
    }
    return await this.initializeGame(cityName);
  }
}
