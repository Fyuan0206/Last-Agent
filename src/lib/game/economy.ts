// 城市生存经济系统核心逻辑

import { LifeSkillManager, LifeSkillEffectCalculator } from './skills';
import { BUSINESS_OPPORTUNITIES, INVESTMENT_OPPORTUNITIES, LIVING_COSTS } from './map';

// 工作类型
export enum JobType {
  FULL_TIME = 'full_time',     // 全职工作
  PART_TIME = 'part_time',     // 兼职工作
  FREELANCE = 'freelance',     // 自由职业
  TEMPORARY = 'temporary'      // 临时工作
}

// 工作状态
export enum JobStatus {
  EMPLOYED = 'employed',       // 已就业
  UNEMPLOYED = 'unemployed',   // 失业
  SEARCHING = 'searching'      // 正在找工作
}

// 工作接口
export interface Job {
  id: string;
  title: string;
  description: string;
  type: JobType;
  salary: number;              // 月薪
  hoursPerWeek: number;        // 每周工作小时
  requirements: {
    experience: number;        // 工作经验要求（年）
    skills: Record<string, number>; // 技能要求
  };
  benefits: string[];          // 福利
  location: string;            // 工作地点
  company: string;             // 公司名称
}

// 创业状态
export enum BusinessStatus {
  NOT_STARTED = 'not_started', // 未开始
  PLANNING = 'planning',       // 规划中
  OPERATING = 'operating',     // 运营中
  FAILED = 'failed',           // 失败
  SUCCESSFUL = 'successful'    // 成功
}

// 创业接口
export interface Business {
  id: string;
  name: string;
  type: string;
  status: BusinessStatus;
  initialCost: number;         // 初始成本
  monthlyRevenue: number;      // 月收入
  monthlyExpenses: number;     // 月支出
  profit: number;              // 月利润
  employees: number;           // 员工数量
  level: number;               // 业务等级（1-5）
  riskLevel: number;           // 风险等级（1-5）
  requiredSkills: string[];    // 所需技能
  startDate: Date;
  lastUpdated: Date;
}

// 投资状态
export enum InvestmentStatus {
  HOLDING = 'holding',         // 持有中
  SOLD = 'sold',               // 已卖出
  LOST = 'lost'                // 已亏损
}

// 投资接口
export interface Investment {
  id: string;
  name: string;
  type: string;
  status: InvestmentStatus;
  amount: number;              // 投资金额
  currentValue: number;        // 当前价值
  returnRate: number;          // 回报率
  riskLevel: number;           // 风险等级（1-5）
  purchaseDate: Date;
  lastUpdated: Date;
}

// 消费类别
export enum ExpenseCategory {
  HOUSING = 'housing',         // 住房
  FOOD = 'food',               // 食物
  TRANSPORTATION = 'transportation', // 交通
  ENTERTAINMENT = 'entertainment', // 娱乐
  HEALTHCARE = 'healthcare',   // 医疗
  EDUCATION = 'education',     // 教育
  SHOPPING = 'shopping',       // 购物
  UTILITIES = 'utilities',     // 水电杂费
  INSURANCE = 'insurance',     // 保险
  OTHER = 'other'              // 其他
}

// 消费记录接口
export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: Date;
  recurring: boolean;          // 是否为 recurring 支出
  frequency?: 'weekly' | 'monthly' | 'yearly'; //  recurrence 频率
}

// 财务状态接口
export interface FinancialStatus {
  cash: number;                // 现金
  savings: number;             // 储蓄
  investments: number;         // 投资总额
  monthlyIncome: number;       // 月收入
  monthlyExpenses: number;     // 月支出
  netWorth: number;            // 净资产
  creditScore: number;         // 信用评分（300-850）
  debt: number;                // 债务
}

// 经济管理器类
export class EconomyManager {
  private financialStatus: FinancialStatus;
  private currentJob: Job | null;
  private currentBusiness: Business | null;
  private investments: Investment[];
  private expenses: Expense[];
  private jobStatus: JobStatus;
  private skillManager: LifeSkillManager;

  constructor(initialCash: number = 10000, skillManager: LifeSkillManager) {
    this.financialStatus = {
      cash: initialCash,
      savings: 0,
      investments: 0,
      monthlyIncome: 0,
      monthlyExpenses: 0,
      netWorth: initialCash,
      creditScore: 650, // 初始信用评分
      debt: 0
    };

    this.currentJob = null;
    this.currentBusiness = null;
    this.investments = [];
    this.expenses = [];
    this.jobStatus = JobStatus.UNEMPLOYED;
    this.skillManager = skillManager;

    // 初始化固定支出
    this.initializeFixedExpenses();
  }

  // 初始化固定支出
  private initializeFixedExpenses(): void {
    // 住房支出（根据城市和区域不同而不同）
    this.addExpense({
      description: '房租',
      amount: 2000, // 初始默认值，后续根据实际情况调整
      category: ExpenseCategory.HOUSING,
      recurring: true,
      frequency: 'monthly'
    });

    // 食物支出
    this.addExpense({
      description: '餐饮',
      amount: LIVING_COSTS.FOOD,
      category: ExpenseCategory.FOOD,
      recurring: true,
      frequency: 'monthly'
    });

    // 交通支出
    this.addExpense({
      description: '交通',
      amount: LIVING_COSTS.TRANSPORT,
      category: ExpenseCategory.TRANSPORTATION,
      recurring: true,
      frequency: 'monthly'
    });

    // 娱乐支出
    this.addExpense({
      description: '娱乐',
      amount: LIVING_COSTS.ENTERTAINMENT,
      category: ExpenseCategory.ENTERTAINMENT,
      recurring: true,
      frequency: 'monthly'
    });

    // 医疗支出
    this.addExpense({
      description: '医疗',
      amount: LIVING_COSTS.HEALTHCARE,
      category: ExpenseCategory.HEALTHCARE,
      recurring: true,
      frequency: 'monthly'
    });

    // 水电杂费
    this.addExpense({
      description: '水电杂费',
      amount: LIVING_COSTS.UTILITIES,
      category: ExpenseCategory.UTILITIES,
      recurring: true,
      frequency: 'monthly'
    });

    // 保险支出
    this.addExpense({
      description: '保险',
      amount: LIVING_COSTS.INSURANCE,
      category: ExpenseCategory.INSURANCE,
      recurring: true,
      frequency: 'monthly'
    });

    // 更新月支出总额
    this.updateMonthlyExpenses();
  }

  // 获取财务状态
  getFinancialStatus(): FinancialStatus {
    return { ...this.financialStatus };
  }

  // 获取当前工作
  getCurrentJob(): Job | null {
    return this.currentJob;
  }

  // 获取当前创业状态
  getCurrentBusiness(): Business | null {
    return this.currentBusiness;
  }

  // 获取投资列表
  getInvestments(): Investment[] {
    return [...this.investments];
  }

  // 获取支出记录
  getExpenses(): Expense[] {
    return [...this.expenses];
  }

  // 获取工作状态
  getJobStatus(): JobStatus {
    return this.jobStatus;
  }

  // 更新房租
  updateRent(rentAmount: number): void {
    const rentExpense = this.expenses.find(expense => 
      expense.description === '房租' && expense.category === ExpenseCategory.HOUSING
    );

    if (rentExpense) {
      this.financialStatus.cash += rentExpense.amount;
      rentExpense.amount = rentAmount;
      this.financialStatus.cash -= rentAmount;
      this.updateMonthlyExpenses();
    }
  }

  // 找工作
  searchJobs(): Job[] {
    // 基于技能和经验生成工作列表
    const jobs: Job[] = [];
    const skillLevels = this.skillManager.getAllSkills().reduce((acc, skill) => {
      acc[skill.type] = skill.level;
      return acc;
    }, {} as Record<string, number>);

    // 生成编程相关工作
    if (skillLevels.programming && skillLevels.programming >= 1) {
      jobs.push({
        id: 'job_programmer_junior',
        title: '初级程序员',
        description: '编写和维护基础代码，参与项目开发',
        type: JobType.FULL_TIME,
        salary: 8000 + (skillLevels.programming - 1) * 1000,
        hoursPerWeek: 40,
        requirements: {
          experience: 0,
          skills: {
            'skill_programming_basic': 1
          }
        },
        benefits: ['五险一金', '年终奖', '带薪年假'],
        location: '科技园区',
        company: '科技公司'
      });

      if (skillLevels.programming >= 5) {
        jobs.push({
          id: 'job_programmer_senior',
          title: '高级程序员',
          description: '负责复杂系统设计和开发，指导初级开发者',
          type: JobType.FULL_TIME,
          salary: 15000 + (skillLevels.programming - 5) * 2000,
          hoursPerWeek: 40,
          requirements: {
            experience: 3,
            skills: {
              'skill_programming_basic': 5
            }
          },
          benefits: ['五险一金', '年终奖', '股票期权', '带薪年假', '技术培训'],
          location: '科技园区',
          company: '大型科技公司'
        });
      }
    }

    // 生成销售相关工作
    if (skillLevels.sales && skillLevels.sales >= 1) {
      jobs.push({
        id: 'job_sales_assistant',
        title: '销售助理',
        description: '协助销售团队完成销售任务，维护客户关系',
        type: JobType.FULL_TIME,
        salary: 5000 + (skillLevels.sales - 1) * 500,
        hoursPerWeek: 40,
        requirements: {
          experience: 0,
          skills: {
            'skill_sales_basic': 1
          }
        },
        benefits: ['五险一金', '销售提成', '带薪年假'],
        location: '商业区',
        company: '销售公司'
      });
    }

    // 生成设计相关工作
    if (skillLevels.design && skillLevels.design >= 1) {
      jobs.push({
        id: 'job_designer_junior',
        title: '初级设计师',
        description: '创建基础设计作品，参与设计项目',
        type: JobType.FULL_TIME,
        salary: 6000 + (skillLevels.design - 1) * 800,
        hoursPerWeek: 40,
        requirements: {
          experience: 0,
          skills: {
            'skill_design_basic': 1
          }
        },
        benefits: ['五险一金', '创意奖金', '带薪年假'],
        location: '创意园区',
        company: '设计公司'
      });
    }

    // 生成兼职工作
    jobs.push({
      id: 'job_retail_parttime',
      title: ' retail兼职',
      description: '在零售店工作，负责销售和客户服务',
      type: JobType.PART_TIME,
      salary: 2000,
      hoursPerWeek: 20,
      requirements: {
        experience: 0,
        skills: {}
      },
      benefits: ['灵活工作时间'],
      location: '商业区',
      company: '零售商店'
    });

    jobs.push({
      id: 'job_food_delivery',
      title: '外卖配送',
      description: '配送外卖订单，灵活工作',
      type: JobType.FREELANCE,
      salary: 3000,
      hoursPerWeek: 30,
      requirements: {
        experience: 0,
        skills: {}
      },
      benefits: ['灵活工作时间', '多劳多得'],
      location: '全城',
      company: '外卖平台'
    });

    return jobs;
  }

  // 申请工作
  applyForJob(jobId: string): boolean {
    const availableJobs = this.searchJobs();
    const job = availableJobs.find(j => j.id === jobId);

    if (!job) return false;

    // 检查技能要求
    const meetsRequirements = Object.entries(job.requirements.skills).every(([skillId, requiredLevel]) => {
      const skill = this.skillManager.getSkill(skillId);
      return skill && skill.level >= requiredLevel;
    });

    if (!meetsRequirements) return false;

    // 计算工作成功率（基于技能和随机因素）
    const baseSuccessRate = 70;
    const skillBonus = Object.entries(job.requirements.skills).reduce((total, [skillId, requiredLevel]) => {
      const skill = this.skillManager.getSkill(skillId);
      if (skill) {
        total += (skill.level - requiredLevel) * 5;
      }
      return total;
    }, 0);

    const successRate = Math.min(95, baseSuccessRate + skillBonus);
    const random = Math.random() * 100;

    if (random <= successRate) {
      // 申请成功
      this.currentJob = job;
      this.jobStatus = JobStatus.EMPLOYED;
      this.financialStatus.monthlyIncome = job.salary;
      this.updateNetWorth();
      return true;
    }

    return false;
  }

  // 辞职
  quitJob(): void {
    this.currentJob = null;
    this.jobStatus = JobStatus.UNEMPLOYED;
    this.financialStatus.monthlyIncome = 0;
    this.updateNetWorth();
  }

  // 开始创业
  startBusiness(businessId: string): boolean {
    const businessOpportunity = BUSINESS_OPPORTUNITIES.find(b => b.id === businessId);
    if (!businessOpportunity) return false;

    // 检查资金是否足够
    if (this.financialStatus.cash < businessOpportunity.initialCost) return false;

    // 检查技能要求
    const hasRequiredSkills = businessOpportunity.requiredSkills.some(skillName => {
      const skill = this.skillManager.getAllSkills().find(s => s.name.includes(skillName));
      return skill && skill.level >= 3;
    });

    if (!hasRequiredSkills) return false;

    // 扣除初始成本
    this.financialStatus.cash -= businessOpportunity.initialCost;

    // 创建业务
    this.currentBusiness = {
      id: businessId,
      name: businessOpportunity.name,
      type: businessOpportunity.name,
      status: BusinessStatus.OPERATING,
      initialCost: businessOpportunity.initialCost,
      monthlyRevenue: businessOpportunity.monthlyRevenue,
      monthlyExpenses: businessOpportunity.monthlyExpense,
      profit: businessOpportunity.monthlyRevenue - businessOpportunity.monthlyExpense,
      employees: 1,
      level: 1,
      riskLevel: businessOpportunity.riskLevel,
      requiredSkills: businessOpportunity.requiredSkills,
      startDate: new Date(),
      lastUpdated: new Date()
    };

    // 更新月收入
    this.financialStatus.monthlyIncome = this.currentBusiness.profit;
    this.updateNetWorth();
    return true;
  }

  // 经营业务
  runBusiness(): void {
    if (!this.currentBusiness || this.currentBusiness.status !== BusinessStatus.OPERATING) {
      return;
    }

    // 计算业务收益（考虑技能加成）
    const businessBonus = LifeSkillEffectCalculator.calculateBusinessBonus(
      this.currentBusiness.monthlyRevenue,
      this.skillManager
    );

    const expenses = this.currentBusiness.monthlyExpenses;
    const profit = businessBonus - expenses;

    // 更新业务状态
    this.currentBusiness.monthlyRevenue = businessBonus;
    this.currentBusiness.profit = profit;
    this.currentBusiness.lastUpdated = new Date();

    // 更新财务状态
    this.financialStatus.cash += profit;
    this.financialStatus.monthlyIncome = profit;
    this.updateNetWorth();

    // 业务等级提升检查
    if (Math.random() < 0.1) { // 10% 几率提升等级
      this.currentBusiness.level = Math.min(5, this.currentBusiness.level + 1);
      this.currentBusiness.monthlyRevenue *= 1.2; // 等级提升增加20%收入
      this.currentBusiness.monthlyExpenses *= 1.1; // 等级提升增加10%支出
    }
  }

  // 关闭业务
  closeBusiness(): void {
    if (!this.currentBusiness) return;

    this.currentBusiness.status = BusinessStatus.FAILED;
    this.currentBusiness = null;
    this.financialStatus.monthlyIncome = 0;
    this.updateNetWorth();
  }

  // 进行投资
  makeInvestment(investmentId: string, amount: number): boolean {
    const investmentOpportunity = INVESTMENT_OPPORTUNITIES.find(i => i.id === investmentId);
    if (!investmentOpportunity) return false;

    // 检查资金是否足够
    if (this.financialStatus.cash < amount) return false;

    // 检查最低投资金额
    if (amount < investmentOpportunity.minimumInvestment) return false;

    // 扣除投资金额
    this.financialStatus.cash -= amount;

    // 创建投资
    const investment: Investment = {
      id: `investment_${Date.now()}`,
      name: investmentOpportunity.name,
      type: investmentOpportunity.name,
      status: InvestmentStatus.HOLDING,
      amount,
      currentValue: amount,
      returnRate: investmentOpportunity.expectedReturn,
      riskLevel: investmentOpportunity.riskLevel,
      purchaseDate: new Date(),
      lastUpdated: new Date()
    };

    this.investments.push(investment);
    this.financialStatus.investments += amount;
    this.updateNetWorth();
    return true;
  }

  // 更新投资价值
  updateInvestments(): void {
    this.investments.forEach(investment => {
      if (investment.status === InvestmentStatus.HOLDING) {
        // 计算投资回报（考虑技能加成）
        const baseReturn = investment.amount * investment.returnRate / 12; // 月回报率
        const adjustedReturn = LifeSkillEffectCalculator.calculateInvestmentReturn(
          baseReturn,
          this.skillManager
        );

        // 添加随机波动
        const randomFactor = 0.8 + Math.random() * 0.4; // 0.8-1.2
        const finalReturn = adjustedReturn * randomFactor;

        // 更新投资价值
        investment.currentValue += finalReturn;
        investment.lastUpdated = new Date();

        // 检查投资风险
        if (investment.riskLevel >= 4 && Math.random() < 0.05) { // 5% 几率亏损
          investment.status = InvestmentStatus.LOST;
          this.financialStatus.investments -= investment.amount;
          this.financialStatus.cash += investment.currentValue;
          this.financialStatus.investments += investment.currentValue;
        }
      }
    });

    // 更新投资总额
    this.financialStatus.investments = this.investments
      .filter(inv => inv.status === InvestmentStatus.HOLDING)
      .reduce((total, inv) => total + inv.currentValue, 0);

    this.updateNetWorth();
  }

  // 卖出投资
  sellInvestment(investmentId: string): number {
    const investmentIndex = this.investments.findIndex(inv => inv.id === investmentId);
    if (investmentIndex === -1) return 0;

    const investment = this.investments[investmentIndex];
    if (investment.status !== InvestmentStatus.HOLDING) return 0;

    // 更新投资状态
    investment.status = InvestmentStatus.SOLD;
    investment.lastUpdated = new Date();

    // 更新财务状态
    const proceeds = investment.currentValue;
    this.financialStatus.cash += proceeds;
    this.financialStatus.investments -= investment.currentValue;
    this.updateNetWorth();

    return proceeds;
  }

  // 添加支出
  addExpense(expense: Omit<Expense, 'id' | 'date'>): void {
    const newExpense: Expense = {
      ...expense,
      id: `expense_${Date.now()}`,
      date: new Date()
    };

    this.expenses.push(newExpense);
    this.financialStatus.cash -= expense.amount;
    this.updateMonthlyExpenses();
    this.updateNetWorth();
  }

  // 更新月支出总额
  private updateMonthlyExpenses(): void {
    const monthlyExpenses = this.expenses
      .filter(expense => expense.recurring && expense.frequency === 'monthly')
      .reduce((total, expense) => total + expense.amount, 0);

    this.financialStatus.monthlyExpenses = monthlyExpenses;
  }

  // 支付月度账单
  payMonthlyBills(): void {
    // 支付所有月度支出
    const monthlyExpenses = this.expenses
      .filter(expense => expense.recurring && expense.frequency === 'monthly')
      .reduce((total, expense) => total + expense.amount, 0);

    // 应用生活成本降低技能效果
    const adjustedExpenses = LifeSkillEffectCalculator.calculateLivingCostReduction(
      monthlyExpenses,
      this.skillManager
    );

    // 扣除支出
    this.financialStatus.cash -= adjustedExpenses;

    // 添加新的月度支出记录
    this.expenses.push({
      id: `expense_bills_${Date.now()}`,
      description: '月度账单',
      amount: adjustedExpenses,
      category: ExpenseCategory.OTHER,
      date: new Date(),
      recurring: false
    });

    this.updateNetWorth();
  }

  // 储蓄
  saveMoney(amount: number): boolean {
    if (this.financialStatus.cash < amount) return false;

    this.financialStatus.cash -= amount;
    this.financialStatus.savings += amount;
    this.updateNetWorth();
    return true;
  }

  // 取钱
  withdrawMoney(amount: number): boolean {
    if (this.financialStatus.savings < amount) return false;

    this.financialStatus.savings -= amount;
    this.financialStatus.cash += amount;
    this.updateNetWorth();
    return true;
  }

  // 更新净资产
  private updateNetWorth(): void {
    this.financialStatus.netWorth = 
      this.financialStatus.cash +
      this.financialStatus.savings +
      this.financialStatus.investments -
      this.financialStatus.debt;
  }

  // 模拟一个月的生活
  simulateMonth(): {
    cashFlow: number;
    netWorthChange: number;
    summary: string;
  } {
    const initialNetWorth = this.financialStatus.netWorth;

    // 计算月收入
    let monthlyIncome = this.financialStatus.monthlyIncome;

    // 经营业务（如果有）
    if (this.currentBusiness && this.currentBusiness.status === BusinessStatus.OPERATING) {
      this.runBusiness();
      monthlyIncome = this.currentBusiness.profit;
    }

    // 更新投资
    this.updateInvestments();

    // 支付月度账单
    this.payMonthlyBills();

    // 计算现金流
    const cashFlow = monthlyIncome - this.financialStatus.monthlyExpenses;
    const netWorthChange = this.financialStatus.netWorth - initialNetWorth;

    // 生成月度总结
    let summary = `月度总结：\n`;
    summary += `月收入：${monthlyIncome.toFixed(2)} 元\n`;
    summary += `月支出：${this.financialStatus.monthlyExpenses.toFixed(2)} 元\n`;
    summary += `现金流：${cashFlow.toFixed(2)} 元\n`;
    summary += `净资产变化：${netWorthChange.toFixed(2)} 元\n`;
    summary += `当前净资产：${this.financialStatus.netWorth.toFixed(2)} 元\n`;

    if (this.currentJob) {
      summary += `当前工作：${this.currentJob.title} (${this.currentJob.salary} 元/月)\n`;
    } else if (this.currentBusiness) {
      summary += `当前业务：${this.currentBusiness.name} (等级 ${this.currentBusiness.level})\n`;
      summary += `业务利润：${this.currentBusiness.profit.toFixed(2)} 元/月\n`;
    } else {
      summary += `当前状态：失业\n`;
    }

    return {
      cashFlow,
      netWorthChange,
      summary
    };
  }

  // 获取财务建议
  getFinancialAdvice(): string[] {
    const advice: string[] = [];

    // 储蓄建议
    if (this.financialStatus.savings < this.financialStatus.monthlyExpenses * 3) {
      advice.push('建议增加储蓄，至少保持3个月的生活费作为应急基金');
    }

    // 投资建议
    if (this.financialStatus.savings > this.financialStatus.monthlyExpenses * 6 && this.investments.length === 0) {
      advice.push('建议将部分储蓄用于投资，以获得更高的回报');
    }

    // 就业建议
    if (this.jobStatus === JobStatus.UNEMPLOYED) {
      advice.push('建议积极寻找工作，以稳定收入来源');
    }

    // 支出建议
    if (this.financialStatus.monthlyExpenses > this.financialStatus.monthlyIncome * 0.8) {
      advice.push('建议控制支出，避免过度消费');
    }

    // 创业建议
    if (this.financialStatus.cash > 100000 && !this.currentBusiness) {
      advice.push('建议考虑创业，利用现有资金开展业务');
    }

    // 技能提升建议
    advice.push('建议提升技能水平，以增加收入潜力');

    return advice.length > 0 ? advice : ['财务状况良好，继续保持！'];
  }
}

// 经济相关工具函数
export function calculateTax(income: number): number {
  // 简化的税率计算
  if (income <= 5000) return 0;
  if (income <= 10000) return income * 0.03;
  if (income <= 30000) return income * 0.1;
  if (income <= 50000) return income * 0.2;
  return income * 0.3;
}

export function calculateCreditScore(financialStatus: FinancialStatus): number {
  // 简化的信用评分计算
  let score = 650;

  // 收入影响
  if (financialStatus.monthlyIncome > 10000) score += 50;
  else if (financialStatus.monthlyIncome < 3000) score -= 50;

  // 储蓄影响
  if (financialStatus.savings > financialStatus.monthlyExpenses * 6) score += 30;

  // 债务影响
  if (financialStatus.debt > financialStatus.monthlyIncome * 3) score -= 100;

  // 净资产影响
  if (financialStatus.netWorth > 500000) score += 100;

  // 确保分数在合理范围内
  return Math.max(300, Math.min(850, score));
}

export function getInvestmentRiskLevel(risk: number): string {
  const riskLevels = {
    1: '极低',
    2: '低',
    3: '中等',
    4: '高',
    5: '极高'
  };
  return riskLevels[risk as keyof typeof riskLevels] || '未知';
}

export function formatCurrency(amount: number): string {
  return amount.toFixed(2) + ' 元';
}

export function calculateMonthlyBudget(income: number): Record<ExpenseCategory, number> {
  // 推荐预算分配
  return {
    [ExpenseCategory.HOUSING]: income * 0.3,      // 住房 30%
    [ExpenseCategory.FOOD]: income * 0.2,          // 食物 20%
    [ExpenseCategory.TRANSPORTATION]: income * 0.1, // 交通 10%
    [ExpenseCategory.ENTERTAINMENT]: income * 0.1,  // 娱乐 10%
    [ExpenseCategory.HEALTHCARE]: income * 0.05,    // 医疗 5%
    [ExpenseCategory.EDUCATION]: income * 0.05,     // 教育 5%
    [ExpenseCategory.SHOPPING]: income * 0.05,      // 购物 5%
    [ExpenseCategory.UTILITIES]: income * 0.05,     // 水电杂费 5%
    [ExpenseCategory.INSURANCE]: income * 0.05,     // 保险 5%
    [ExpenseCategory.OTHER]: income * 0.05          // 其他 5%
  };
}
