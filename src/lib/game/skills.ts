// AI技能系统核心逻辑

// 生活技能类型
export enum LifeSkillType {
  // 职业技能
  PROGRAMMING = 'programming',       // 编程
  DESIGN = 'design',                 // 设计
  MARKETING = 'marketing',           // 市场营销
  SALES = 'sales',                   // 销售
  MANAGEMENT = 'management',         // 管理
  FINANCE = 'finance',               // 金融
  EDUCATION = 'education',           // 教育
  HEALTHCARE = 'healthcare',         // 医疗
  ENGINEERING = 'engineering',       // 工程
  ART = 'art',                       // 艺术
  
  // 生活技能
  COOKING = 'cooking',               // 烹饪
  CLEANING = 'cleaning',             // 清洁
  GARDENING = 'gardening',           // 园艺
  HANDYMAN = 'handyman',             // 手工维修
  FITNESS = 'fitness',               // 健身
  
  // 社交技能
  COMMUNICATION = 'communication',   // 沟通
  NETWORKING = 'networking',         // 社交网络
  NEGOTIATION = 'negotiation',       // 谈判
  TEAMWORK = 'teamwork',             // 团队合作
  
  // 个人技能
  PROBLEM_SOLVING = 'problem_solving', // 问题解决
  CREATIVITY = 'creativity',         // 创造力
  LEARNING = 'learning',             // 学习能力
  TIME_MANAGEMENT = 'time_management', // 时间管理
  STRESS_MANAGEMENT = 'stress_management' // 压力管理
}

// 技能效果类型
export enum SkillEffectType {
  INCOME_BONUS = 'income_bonus',       // 收入加成
  JOB_SUCCESS = 'job_success',         // 工作成功率
  BUSINESS_BONUS = 'business_bonus',   // 创业加成
  INVESTMENT_RETURN = 'investment_return', // 投资回报
  LIVING_COST_REDUCTION = 'living_cost_reduction', // 生活成本降低
  SOCIAL_BONUS = 'social_bonus',       // 社交加成
  HEALTH_BONUS = 'health_bonus',       // 健康加成
  HAPPINESS_BONUS = 'happiness_bonus', // 快乐加成
  LEARNING_SPEED = 'learning_speed',   // 学习速度
  EFFICIENCY_BONUS = 'efficiency_bonus', // 效率加成
  
  // 属性加成
  CREATIVITY = 'creativity',
  COMMUNICATION = 'communication',
  NEGOTIATION = 'negotiation',
  TEAMWORK = 'teamwork'
}

// 技能接口
export interface LifeSkill {
  id: string;
  name: string;
  type: LifeSkillType;
  description: string;
  level: number;
  maxLevel: number;
  experience: number;
  effects: Record<string, number>;
}

// 技能经验配置
const SKILL_EXPERIENCE_REQUIREMENT = {
  1: 0,
  2: 100,
  3: 300,
  4: 600,
  5: 1000,
  6: 1500,
  7: 2100,
  8: 2800,
  9: 3600,
  10: 4500
};

// 基础技能定义
export const BASE_LIFE_SKILLS: LifeSkill[] = [
  // 职业技能
  {
    id: 'skill_programming_basic',
    name: '基础编程',
    type: LifeSkillType.PROGRAMMING,
    description: '编写基础代码的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.INCOME_BONUS]: 10,
      [SkillEffectType.JOB_SUCCESS]: 8
    }
  },
  {
    id: 'skill_design_basic',
    name: '基础设计',
    type: LifeSkillType.DESIGN,
    description: '创建基础设计的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.INCOME_BONUS]: 8,
      [SkillEffectType.CREATIVITY]: 5
    }
  },
  {
    id: 'skill_marketing_basic',
    name: '基础营销',
    type: LifeSkillType.MARKETING,
    description: '推广产品和服务的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.BUSINESS_BONUS]: 10,
      [SkillEffectType.COMMUNICATION]: 5
    }
  },
  {
    id: 'skill_sales_basic',
    name: '基础销售',
    type: LifeSkillType.SALES,
    description: '销售产品和服务的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.INCOME_BONUS]: 12,
      [SkillEffectType.NEGOTIATION]: 5
    }
  },
  {
    id: 'skill_management_basic',
    name: '基础管理',
    type: LifeSkillType.MANAGEMENT,
    description: '管理团队和项目的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.INCOME_BONUS]: 15,
      [SkillEffectType.TEAMWORK]: 8
    }
  },
  {
    id: 'skill_finance_basic',
    name: '基础金融',
    type: LifeSkillType.FINANCE,
    description: '管理财务和投资的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.INVESTMENT_RETURN]: 10,
      [SkillEffectType.INCOME_BONUS]: 8
    }
  },
  
  // 生活技能
  {
    id: 'skill_cooking_basic',
    name: '基础烹饪',
    type: LifeSkillType.COOKING,
    description: '制作基础餐点的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.LIVING_COST_REDUCTION]: 5,
      [SkillEffectType.HAPPINESS_BONUS]: 3
    }
  },
  {
    id: 'skill_fitness_basic',
    name: '基础健身',
    type: LifeSkillType.FITNESS,
    description: '保持身体健康的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.HEALTH_BONUS]: 10,
      [SkillEffectType.HAPPINESS_BONUS]: 5
    }
  },
  
  // 社交技能
  {
    id: 'skill_communication_basic',
    name: '基础沟通',
    type: LifeSkillType.COMMUNICATION,
    description: '与他人有效沟通的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.SOCIAL_BONUS]: 10,
      [SkillEffectType.JOB_SUCCESS]: 5
    }
  },
  {
    id: 'skill_networking_basic',
    name: '基础社交',
    type: LifeSkillType.NETWORKING,
    description: '建立和维护社交网络的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.SOCIAL_BONUS]: 12,
      [SkillEffectType.BUSINESS_BONUS]: 5
    }
  },
  
  // 个人技能
  {
    id: 'skill_problem_solving_basic',
    name: '基础问题解决',
    type: LifeSkillType.PROBLEM_SOLVING,
    description: '解决日常问题的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.JOB_SUCCESS]: 8,
      [SkillEffectType.EFFICIENCY_BONUS]: 5
    }
  },
  {
    id: 'skill_learning_basic',
    name: '基础学习',
    type: LifeSkillType.LEARNING,
    description: '快速学习新事物的能力',
    level: 1,
    maxLevel: 10,
    experience: 0,
    effects: {
      [SkillEffectType.LEARNING_SPEED]: 15,
      [SkillEffectType.JOB_SUCCESS]: 3
    }
  }
];

// 技能管理器类
export class LifeSkillManager {
  private skills: Map<string, LifeSkill>;

  constructor(initialSkills: LifeSkill[] = BASE_LIFE_SKILLS) {
    this.skills = new Map();
    initialSkills.forEach(skill => {
      this.skills.set(skill.id, skill);
    });
  }

  // 获取所有技能
  getAllSkills(): LifeSkill[] {
    return Array.from(this.skills.values());
  }

  // 获取特定类型的技能
  getSkillsByType(type: LifeSkillType): LifeSkill[] {
    return Array.from(this.skills.values()).filter(skill => skill.type === type);
  }

  // 获取特定技能
  getSkill(skillId: string): LifeSkill | undefined {
    return this.skills.get(skillId);
  }

  // 添加技能经验
  addExperience(skillId: string, experience: number): boolean {
    const skill = this.skills.get(skillId);
    if (!skill) return false;

    if (skill.level >= skill.maxLevel) return false;

    skill.experience += experience;
    const newLevel = this.calculateLevel(skill.experience);

    if (newLevel > skill.level) {
      skill.level = newLevel;
      this.updateSkillEffects(skill);
    }

    return true;
  }

  // 计算技能效果
  calculateSkillEffects(skillType: LifeSkillType, level: number): Record<string, number> {
    const baseSkill = BASE_LIFE_SKILLS.find(s => s.type === skillType);
    if (!baseSkill) return {};
    
    const baseEffects = baseSkill.effects;
    const levelMultiplier = 1 + (level - 1) * 0.1;
    const effects: Record<string, number> = {};

    Object.keys(baseEffects).forEach(effectType => {
      effects[effectType] = Math.round(baseEffects[effectType] * levelMultiplier);
    });
    
    return effects;
  }

  // 计算技能等级
  private calculateLevel(experience: number): number {
    for (let level = 10; level >= 1; level--) {
      if (experience >= SKILL_EXPERIENCE_REQUIREMENT[level as keyof typeof SKILL_EXPERIENCE_REQUIREMENT]) {
        return level;
      }
    }
    return 1;
  }

  // 更新技能效果
  private updateSkillEffects(skill: LifeSkill): void {
    const baseEffects = this.getBaseEffects(skill.id);
    const levelMultiplier = 1 + (skill.level - 1) * 0.1;

    Object.keys(baseEffects).forEach(effectType => {
      skill.effects[effectType] = Math.round(baseEffects[effectType] * levelMultiplier);
    });
  }

  // 获取技能基础效果
  private getBaseEffects(skillId: string): Record<string, number> {
    const baseSkill = BASE_LIFE_SKILLS.find(s => s.id === skillId);
    return baseSkill?.effects || {};
  }

  // 计算技能效果总和
  calculateTotalEffect(effectType: SkillEffectType): number {
    let totalEffect = 0;
    
    this.skills.forEach(skill => {
      if (skill.effects[effectType]) {
        totalEffect += skill.effects[effectType];
      }
    });

    return totalEffect;
  }

  // 计算特定类型技能的总效果
  calculateTypeEffect(type: LifeSkillType, effectType: SkillEffectType): number {
    let totalEffect = 0;
    
    this.getSkillsByType(type).forEach(skill => {
      if (skill.effects[effectType]) {
        totalEffect += skill.effects[effectType];
      }
    });

    return totalEffect;
  }

  // 检查技能要求是否满足
  meetsSkillRequirement(requirements: Record<string, number>): boolean {
    for (const [skillId, requiredLevel] of Object.entries(requirements)) {
      const skill = this.skills.get(skillId);
      if (!skill || skill.level < requiredLevel) {
        return false;
      }
    }
    return true;
  }

  // 使用技能（获得经验）
  useSkill(skillId: string, actionType: 'work' | 'business' | 'social' | 'learning' | 'daily' | 'craft'): boolean {
    const skill = this.skills.get(skillId);
    if (!skill) return false;

    // 根据行动类型给予不同经验
    let experienceGained = 0;
    
    switch (actionType) {
      case 'work':
        experienceGained = 15;
        break;
      case 'business':
        experienceGained = 20;
        break;
      case 'social':
        experienceGained = 10;
        break;
      case 'learning':
        experienceGained = 12;
        break;
      case 'daily':
        experienceGained = 8;
        break;
      case 'craft':
        experienceGained = 15;
        break;
    }

    // 根据技能等级调整经验获取
    const levelMultiplier = 1 + (skill.level - 1) * 0.05;
    const adjustedExperience = Math.round(experienceGained * levelMultiplier);

    return this.addExperience(skillId, adjustedExperience);
  }

  // 获取技能进度
  getSkillProgress(skillId: string): {
    currentLevel: number;
    nextLevel: number;
    currentExperience: number;
    requiredExperience: number;
    progressPercentage: number;
  } {
    const skill = this.skills.get(skillId);
    if (!skill) {
      return {
        currentLevel: 0,
        nextLevel: 1,
        currentExperience: 0,
        requiredExperience: SKILL_EXPERIENCE_REQUIREMENT[1],
        progressPercentage: 0
      };
    }

    const currentLevel = skill.level;
    const nextLevel = Math.min(currentLevel + 1, skill.maxLevel);
    const requiredExperience = SKILL_EXPERIENCE_REQUIREMENT[nextLevel as keyof typeof SKILL_EXPERIENCE_REQUIREMENT] || 0;
    const previousLevelExperience = SKILL_EXPERIENCE_REQUIREMENT[currentLevel as keyof typeof SKILL_EXPERIENCE_REQUIREMENT] || 0;
    const currentLevelExperience = skill.experience - previousLevelExperience;
    const levelExperienceRequired = requiredExperience - previousLevelExperience;
    const progressPercentage = levelExperienceRequired > 0 
      ? Math.min(100, (currentLevelExperience / levelExperienceRequired) * 100) 
      : 100;

    return {
      currentLevel,
      nextLevel,
      currentExperience: skill.experience,
      requiredExperience,
      progressPercentage
    };
  }

  // 导出技能状态
  exportSkills(): LifeSkill[] {
    return Array.from(this.skills.values());
  }

  // 导入技能状态
  importSkills(skills: LifeSkill[]): void {
    skills.forEach(skill => {
      this.skills.set(skill.id, skill);
    });
  }

  // 获取职业技能加成
  calculateCareerBonus(): number {
    const incomeBonus = this.calculateTotalEffect(SkillEffectType.INCOME_BONUS);
    const jobSuccess = this.calculateTotalEffect(SkillEffectType.JOB_SUCCESS);
    return incomeBonus + jobSuccess * 0.5;
  }

  // 获取生活质量加成
  calculateQualityOfLifeBonus(): number {
    const happiness = this.calculateTotalEffect(SkillEffectType.HAPPINESS_BONUS);
    const health = this.calculateTotalEffect(SkillEffectType.HEALTH_BONUS);
    const costReduction = this.calculateTotalEffect(SkillEffectType.LIVING_COST_REDUCTION);
    return happiness + health + costReduction;
  }

  // 获取创业加成
  calculateBusinessBonus(): number {
    const businessBonus = this.calculateTotalEffect(SkillEffectType.BUSINESS_BONUS);
    const creativity = this.calculateTypeEffect(LifeSkillType.CREATIVITY, SkillEffectType.CREATIVITY);
    const problemSolving = this.calculateTypeEffect(LifeSkillType.PROBLEM_SOLVING, SkillEffectType.EFFICIENCY_BONUS);
    return businessBonus + creativity + problemSolving;
  }
}

// 技能效果计算器
export class LifeSkillEffectCalculator {
  // 计算收入加成
  static calculateIncomeBonus(
    baseIncome: number,
    skillManager: LifeSkillManager
  ): number {
    const incomeBonus = skillManager.calculateTotalEffect(SkillEffectType.INCOME_BONUS);
    const totalIncome = baseIncome * (1 + incomeBonus / 100);
    return Math.round(totalIncome);
  }

  // 计算工作成功率
  static calculateJobSuccessRate(
    baseRate: number,
    skillManager: LifeSkillManager
  ): number {
    const jobSuccess = skillManager.calculateTotalEffect(SkillEffectType.JOB_SUCCESS);
    const totalRate = baseRate + jobSuccess;
    return Math.min(95, totalRate); // 最高95%成功率
  }

  // 计算创业加成
  static calculateBusinessBonus(
    baseValue: number,
    skillManager: LifeSkillManager
  ): number {
    const businessBonus = skillManager.calculateTotalEffect(SkillEffectType.BUSINESS_BONUS);
    const totalValue = baseValue * (1 + businessBonus / 100);
    return Math.round(totalValue);
  }

  // 计算投资回报率
  static calculateInvestmentReturn(
    baseReturn: number,
    skillManager: LifeSkillManager
  ): number {
    const investmentBonus = skillManager.calculateTotalEffect(SkillEffectType.INVESTMENT_RETURN);
    const totalReturn = baseReturn * (1 + investmentBonus / 100);
    return totalReturn;
  }

  // 计算生活成本降低
  static calculateLivingCostReduction(
    baseCost: number,
    skillManager: LifeSkillManager
  ): number {
    const costReduction = skillManager.calculateTotalEffect(SkillEffectType.LIVING_COST_REDUCTION);
    const totalCost = baseCost * (1 - Math.min(0.5, costReduction / 100)); // 最高降低50%
    return Math.round(totalCost);
  }

  // 计算社交加成
  static calculateSocialBonus(
    baseValue: number,
    skillManager: LifeSkillManager
  ): number {
    const socialBonus = skillManager.calculateTotalEffect(SkillEffectType.SOCIAL_BONUS);
    const totalValue = baseValue * (1 + socialBonus / 100);
    return Math.round(totalValue);
  }

  // 计算健康加成
  static calculateHealthBonus(
    baseHealth: number,
    skillManager: LifeSkillManager
  ): number {
    const healthBonus = skillManager.calculateTotalEffect(SkillEffectType.HEALTH_BONUS);
    const totalHealth = baseHealth + healthBonus;
    return Math.min(100, totalHealth); // 最高100健康
  }

  // 计算快乐加成
  static calculateHappinessBonus(
    baseHappiness: number,
    skillManager: LifeSkillManager
  ): number {
    const happinessBonus = skillManager.calculateTotalEffect(SkillEffectType.HAPPINESS_BONUS);
    const totalHappiness = baseHappiness + happinessBonus;
    return Math.min(100, totalHappiness); // 最高100快乐
  }

  // 计算学习速度
  static calculateLearningSpeed(
    baseSpeed: number,
    skillManager: LifeSkillManager
  ): number {
    const learningSpeed = skillManager.calculateTotalEffect(SkillEffectType.LEARNING_SPEED);
    const totalSpeed = baseSpeed * (1 + learningSpeed / 100);
    return totalSpeed;
  }

  // 计算效率加成
  static calculateEfficiencyBonus(
    baseEfficiency: number,
    skillManager: LifeSkillManager
  ): number {
    const efficiencyBonus = skillManager.calculateTotalEffect(SkillEffectType.EFFICIENCY_BONUS);
    const totalEfficiency = baseEfficiency * (1 + efficiencyBonus / 100);
    return totalEfficiency;
  }

  // 计算交易效率
  static calculateTradingEfficiency(
    baseEfficiency: number,
    skillManager: LifeSkillManager
  ): number {
    const negotiationBonus = skillManager.calculateTotalEffect(SkillEffectType.NEGOTIATION);
    const totalEfficiency = baseEfficiency * (1 + negotiationBonus / 100);
    return Math.min(2, totalEfficiency); // 最高200%效率
  }

  // 计算制作成功率
  static calculateCraftingSuccessRate(
    baseRate: number,
    skillManager: LifeSkillManager
  ): number {
    const efficiencyBonus = skillManager.calculateTotalEffect(SkillEffectType.EFFICIENCY_BONUS);
    const totalRate = baseRate + efficiencyBonus * 0.5;
    return Math.min(100, totalRate);
  }

  // 计算综合生活质量
  static calculateQualityOfLife(
    skillManager: LifeSkillManager
  ): number {
    const careerBonus = skillManager.calculateCareerBonus();
    const lifeBonus = skillManager.calculateQualityOfLifeBonus();
    const businessBonus = skillManager.calculateBusinessBonus();
    
    // 综合计算生活质量分数
    const totalQuality = careerBonus * 0.4 + lifeBonus * 0.4 + businessBonus * 0.2;
    return Math.round(totalQuality);
  }
}

// 技能相关工具函数
export function getSkillDisplayName(skillId: string): string {
  const skill = BASE_LIFE_SKILLS.find(s => s.id === skillId);
  return skill?.name || '未知技能';
}

export function getSkillDescription(skillId: string): string {
  const skill = BASE_LIFE_SKILLS.find(s => s.id === skillId);
  return skill?.description || '无描述';
}

export function getSkillsByType(type: LifeSkillType): LifeSkill[] {
  return BASE_LIFE_SKILLS.filter(skill => skill.type === type);
}

// 获取技能类型的显示名称
export function getSkillTypeDisplayName(type: LifeSkillType): string {
  const typeNames: Record<LifeSkillType, string> = {
    [LifeSkillType.PROGRAMMING]: '编程',
    [LifeSkillType.DESIGN]: '设计',
    [LifeSkillType.MARKETING]: '市场营销',
    [LifeSkillType.SALES]: '销售',
    [LifeSkillType.MANAGEMENT]: '管理',
    [LifeSkillType.FINANCE]: '金融',
    [LifeSkillType.EDUCATION]: '教育',
    [LifeSkillType.HEALTHCARE]: '医疗',
    [LifeSkillType.ENGINEERING]: '工程',
    [LifeSkillType.ART]: '艺术',
    [LifeSkillType.COOKING]: '烹饪',
    [LifeSkillType.CLEANING]: '清洁',
    [LifeSkillType.GARDENING]: '园艺',
    [LifeSkillType.HANDYMAN]: '手工维修',
    [LifeSkillType.FITNESS]: '健身',
    [LifeSkillType.COMMUNICATION]: '沟通',
    [LifeSkillType.NETWORKING]: '社交网络',
    [LifeSkillType.NEGOTIATION]: '谈判',
    [LifeSkillType.TEAMWORK]: '团队合作',
    [LifeSkillType.PROBLEM_SOLVING]: '问题解决',
    [LifeSkillType.CREATIVITY]: '创造力',
    [LifeSkillType.LEARNING]: '学习能力',
    [LifeSkillType.TIME_MANAGEMENT]: '时间管理',
    [LifeSkillType.STRESS_MANAGEMENT]: '压力管理'
  };
  return typeNames[type] || type;
}

// 获取技能类型分类
export function getSkillTypeCategory(type: LifeSkillType): string {
  const categories: Record<LifeSkillType, string> = {
    [LifeSkillType.PROGRAMMING]: '职业技能',
    [LifeSkillType.DESIGN]: '职业技能',
    [LifeSkillType.MARKETING]: '职业技能',
    [LifeSkillType.SALES]: '职业技能',
    [LifeSkillType.MANAGEMENT]: '职业技能',
    [LifeSkillType.FINANCE]: '职业技能',
    [LifeSkillType.EDUCATION]: '职业技能',
    [LifeSkillType.HEALTHCARE]: '职业技能',
    [LifeSkillType.ENGINEERING]: '职业技能',
    [LifeSkillType.ART]: '职业技能',
    [LifeSkillType.COOKING]: '生活技能',
    [LifeSkillType.CLEANING]: '生活技能',
    [LifeSkillType.GARDENING]: '生活技能',
    [LifeSkillType.HANDYMAN]: '生活技能',
    [LifeSkillType.FITNESS]: '生活技能',
    [LifeSkillType.COMMUNICATION]: '社交技能',
    [LifeSkillType.NETWORKING]: '社交技能',
    [LifeSkillType.NEGOTIATION]: '社交技能',
    [LifeSkillType.TEAMWORK]: '社交技能',
    [LifeSkillType.PROBLEM_SOLVING]: '个人技能',
    [LifeSkillType.CREATIVITY]: '个人技能',
    [LifeSkillType.LEARNING]: '个人技能',
    [LifeSkillType.TIME_MANAGEMENT]: '个人技能',
    [LifeSkillType.STRESS_MANAGEMENT]: '个人技能'
  };
  return categories[type] || '其他技能';
}
