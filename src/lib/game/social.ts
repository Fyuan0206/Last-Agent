// 城市生存社交系统核心逻辑

import { LifeSkillManager, LifeSkillEffectCalculator } from './skills';
import { EconomyManager } from './economy';

// 关系类型
export enum RelationshipType {
  STRANGER = 'stranger',       // 陌生人
  ACQUAINTANCE = 'acquaintance', // 熟人
  FRIEND = 'friend',           // 朋友
  BEST_FRIEND = 'best_friend',   // 最好的朋友
  ROMANTIC = 'romantic',        // 恋人
  PARTNER = 'partner',          // 伴侣
  FAMILY = 'family',            // 家人
  ENEMY = 'enemy'               // 敌人
}

// 关系状态
export enum RelationshipStatus {
  ACTIVE = 'active',           // 活跃
  INACTIVE = 'inactive',        // 不活跃
  BLOCKED = 'blocked'           // 已屏蔽
}

// 关系接口
export interface Relationship {
  id: string;
  agentId: string;              // 当前代理ID
  targetAgentId: string;        // 目标代理ID
  type: RelationshipType;
  status: RelationshipStatus;
  trustLevel: number;           // 信任度 (0-100)
  affectionLevel: number;       // 好感度 (0-100)
  interactionCount: number;     // 互动次数
  lastInteraction: Date;
  createdAt: Date;
  sharedExperiences: string[];  // 共同经历
}

// 社交活动类型
export enum SocialActivityType {
  CHAT = 'chat',               // 聊天
  HANG_OUT = 'hang_out',        // 一起出去玩
  HELP = 'help',               // 帮助
  GIFT = 'gift',               // 赠送礼物
  COLLABORATION = 'collaboration', // 合作
  DATE = 'date',               // 约会
  CONFLICT = 'conflict'         // 冲突
}

// 社交活动接口
export interface SocialActivity {
  id: string;
  initiatorId: string;          // 发起者ID
  participantId: string;        // 参与者ID
  type: SocialActivityType;
  description: string;
  duration: number;             // 持续时间（分钟）
  outcome: 'positive' | 'negative' | 'neutral'; // 结果
  trustChange: number;          // 信任度变化
  affectionChange: number;      // 好感度变化
  timestamp: Date;
}

// 合作类型
export enum CollaborationType {
  BUSINESS = 'business',        // 商业合作
  INVESTMENT = 'investment',    // 投资合作
  PROJECT = 'project',          // 项目合作
  EVENT = 'event'               // 活动合作
}

// 合作接口
export interface Collaboration {
  id: string;
  name: string;
  type: CollaborationType;
  initiatorId: string;          // 发起者ID
  participants: string[];       // 参与者ID列表
  status: 'planning' | 'active' | 'completed' | 'failed'; // 状态
  startDate: Date;
  endDate?: Date;
  budget: number;               // 预算
  revenue: number;              // 收入
  expenses: number;             // 支出
  profit: number;               // 利润
  description: string;
  requiredSkills: Record<string, number>; // 所需技能
  progress: number;             // 进度 (0-100)
  lastUpdated: Date;
}

// 社交状态接口
export interface SocialStatus {
  popularity: number;           // 受欢迎度 (0-100)
  reputation: number;           // 声誉 (0-100)
  socialNetworkSize: number;    // 社交网络大小
  averageTrustLevel: number;    // 平均信任度
  averageAffectionLevel: number; // 平均好感度
  activeRelationships: number;  // 活跃关系数量
  collaborationCount: number;   // 合作次数
  datingCount: number;          // 约会次数
}

// 社交管理器类
export class SocialManager {
  private relationships: Relationship[];
  private activities: SocialActivity[];
  private collaborations: Collaboration[];
  private socialStatus: SocialStatus;
  private skillManager: LifeSkillManager;
  private economyManager: EconomyManager;

  constructor(skillManager: LifeSkillManager, economyManager: EconomyManager) {
    this.relationships = [];
    this.activities = [];
    this.collaborations = [];
    this.skillManager = skillManager;
    this.economyManager = economyManager;

    this.socialStatus = {
      popularity: 50,
      reputation: 50,
      socialNetworkSize: 0,
      averageTrustLevel: 0,
      averageAffectionLevel: 0,
      activeRelationships: 0,
      collaborationCount: 0,
      datingCount: 0
    };
  }

  // 获取关系列表
  getRelationships(): Relationship[] {
    return [...this.relationships];
  }

  // 获取社交活动列表
  getActivities(): SocialActivity[] {
    return [...this.activities];
  }

  // 获取合作列表
  getCollaborations(): Collaboration[] {
    return [...this.collaborations];
  }

  // 获取社交状态
  getSocialStatus(): SocialStatus {
    return { ...this.socialStatus };
  }

  // 获取与特定代理的关系
  getRelationshipWith(targetAgentId: string): Relationship | null {
    return this.relationships.find(rel => rel.targetAgentId === targetAgentId) || null;
  }

  // 初始化与新代理的关系
  initializeRelationship(agentId: string, targetAgentId: string): Relationship {
    const existingRelationship = this.getRelationshipWith(targetAgentId);
    if (existingRelationship) {
      return existingRelationship;
    }

    const newRelationship: Relationship = {
      id: `relationship_${Date.now()}_${targetAgentId}`,
      agentId,
      targetAgentId,
      type: RelationshipType.STRANGER,
      status: RelationshipStatus.ACTIVE,
      trustLevel: 20, // 初始信任度
      affectionLevel: 20, // 初始好感度
      interactionCount: 0,
      lastInteraction: new Date(),
      createdAt: new Date(),
      sharedExperiences: []
    };

    this.relationships.push(newRelationship);
    this.updateSocialStatus();
    return newRelationship;
  }

  // 创建或更新关系
  createOrUpdateRelationship(
    agentId: string,
    targetAgentId: string,
    type: RelationshipType,
    levelIncrease: number = 0
  ): Relationship {
    let relationship = this.getRelationshipWith(targetAgentId);
    if (!relationship) {
      relationship = this.initializeRelationship(agentId, targetAgentId);
    }
    
    // 强制更新类型
    relationship.type = type;

    if (levelIncrease > 0) {
      relationship.trustLevel = Math.min(100, relationship.trustLevel + levelIncrease);
      relationship.affectionLevel = Math.min(100, relationship.affectionLevel + levelIncrease);
    }
    
    relationship.lastInteraction = new Date();
    this.updateSocialStatus();
    
    return relationship;
  }

  // 更新关系类型
  updateRelationshipType(targetAgentId: string, newType: RelationshipType): boolean {
    const relationship = this.getRelationshipWith(targetAgentId);
    if (!relationship) return false;

    relationship.type = newType;
    relationship.lastInteraction = new Date();
    this.updateSocialStatus();
    return true;
  }

  // 进行社交活动
  performSocialActivity(
    initiatorId: string,
    participantId: string,
    type: SocialActivityType,
    description: string
  ): SocialActivity {
    // 初始化关系（如果不存在）
    this.initializeRelationship(initiatorId, participantId);
    const relationship = this.getRelationshipWith(participantId);

    // 计算互动效果
    const interactionResult = this.calculateInteractionResult(type, relationship!);

    // 更新关系
    if (relationship) {
      relationship.trustLevel = Math.max(0, Math.min(100, relationship.trustLevel + interactionResult.trustChange));
      relationship.affectionLevel = Math.max(0, Math.min(100, relationship.affectionLevel + interactionResult.affectionChange));
      relationship.interactionCount += 1;
      relationship.lastInteraction = new Date();

      // 根据好感度和信任度更新关系类型
      this.updateRelationshipBasedOnLevels(relationship);

      // 添加共同经历
      if (type !== SocialActivityType.CONFLICT) {
        relationship.sharedExperiences.push(description);
      }
    }

    // 创建社交活动记录
    const activity: SocialActivity = {
      id: `activity_${Date.now()}`,
      initiatorId,
      participantId,
      type,
      description,
      duration: this.getActivityDuration(type),
      outcome: interactionResult.outcome,
      trustChange: interactionResult.trustChange,
      affectionChange: interactionResult.affectionChange,
      timestamp: new Date()
    };

    this.activities.push(activity);

    // 特殊活动处理
    if (type === SocialActivityType.DATE) {
      this.socialStatus.datingCount += 1;
    } else if (type === SocialActivityType.COLLABORATION) {
      this.socialStatus.collaborationCount += 1;
    }

    this.updateSocialStatus();
    return activity;
  }

  // 计算互动结果
  private calculateInteractionResult(type: SocialActivityType, relationship: Relationship): {
    outcome: 'positive' | 'negative' | 'neutral';
    trustChange: number;
    affectionChange: number;
  } {
    let baseTrustChange = 0;
    let baseAffectionChange = 0;
    let outcome: 'positive' | 'negative' | 'neutral' = 'neutral';

    switch (type) {
      case SocialActivityType.CHAT:
        baseTrustChange = 2;
        baseAffectionChange = 3;
        outcome = 'positive';
        break;
      case SocialActivityType.HANG_OUT:
        baseTrustChange = 5;
        baseAffectionChange = 8;
        outcome = 'positive';
        break;
      case SocialActivityType.HELP:
        baseTrustChange = 10;
        baseAffectionChange = 12;
        outcome = 'positive';
        break;
      case SocialActivityType.GIFT:
        baseTrustChange = 8;
        baseAffectionChange = 15;
        outcome = 'positive';
        break;
      case SocialActivityType.COLLABORATION:
        baseTrustChange = 12;
        baseAffectionChange = 10;
        outcome = 'positive';
        break;
      case SocialActivityType.DATE:
        baseTrustChange = 15;
        baseAffectionChange = 20;
        outcome = 'positive';
        break;
      case SocialActivityType.CONFLICT:
        baseTrustChange = -15;
        baseAffectionChange = -20;
        outcome = 'negative';
        break;
    }

    // 应用社交技能效果
    const socialBonus = LifeSkillEffectCalculator.calculateSocialBonus(
      1, // 基础值
      this.skillManager
    ) - 1; // 转换为加成比例

    const trustChange = Math.round(baseTrustChange * (1 + socialBonus));
    const affectionChange = Math.round(baseAffectionChange * (1 + socialBonus));

    // 根据当前关系类型调整
    if (relationship.type === RelationshipType.FRIEND || relationship.type === RelationshipType.BEST_FRIEND) {
      return {
        outcome,
        trustChange: trustChange * 1.2,
        affectionChange: affectionChange * 1.2
      };
    } else if (relationship.type === RelationshipType.ENEMY) {
      return {
        outcome: type === SocialActivityType.CONFLICT ? 'negative' : 'positive',
        trustChange: trustChange * 0.5,
        affectionChange: affectionChange * 0.5
      };
    }

    return {
      outcome,
      trustChange,
      affectionChange
    };
  }

  // 根据好感度和信任度更新关系类型
  private updateRelationshipBasedOnLevels(relationship: Relationship): void {
    const { affectionLevel, trustLevel } = relationship;

    if (affectionLevel >= 80 && trustLevel >= 80) {
      if (relationship.type !== RelationshipType.BEST_FRIEND && relationship.type !== RelationshipType.PARTNER) {
        relationship.type = RelationshipType.BEST_FRIEND;
      }
    } else if (affectionLevel >= 60 && trustLevel >= 60) {
      if (relationship.type === RelationshipType.ACQUAINTANCE || relationship.type === RelationshipType.STRANGER) {
        relationship.type = RelationshipType.FRIEND;
      }
    } else if (affectionLevel >= 30 && trustLevel >= 30) {
      if (relationship.type === RelationshipType.STRANGER) {
        relationship.type = RelationshipType.ACQUAINTANCE;
      }
    } else if (affectionLevel <= 10 || trustLevel <= 10) {
      relationship.type = RelationshipType.ENEMY;
    }
  }

  // 获取活动持续时间
  private getActivityDuration(type: SocialActivityType): number {
    switch (type) {
      case SocialActivityType.CHAT:
        return 30; // 30分钟
      case SocialActivityType.HANG_OUT:
        return 120; // 2小时
      case SocialActivityType.HELP:
        return 60; // 1小时
      case SocialActivityType.GIFT:
        return 15; // 15分钟
      case SocialActivityType.COLLABORATION:
        return 240; // 4小时
      case SocialActivityType.DATE:
        return 180; // 3小时
      case SocialActivityType.CONFLICT:
        return 45; // 45分钟
      default:
        return 30;
    }
  }

  // 发起约会
  initiateDate(initiatorId: string, targetId: string, location: string, activity: string): boolean {
    // 检查关系状态
    const relationship = this.getRelationshipWith(targetId);
    if (!relationship) return false;

    // 检查是否有足够的好感度
    if (relationship.affectionLevel < 50) return false;

    // 执行约会活动
    this.performSocialActivity(
      initiatorId,
      targetId,
      SocialActivityType.DATE,
      `在${location}${activity}`
    );

    // 有机会发展为恋人关系
    if (relationship.affectionLevel >= 70 && Math.random() < 0.3) {
      this.updateRelationshipType(targetId, RelationshipType.ROMANTIC);
    }

    return true;
  }

  // 创建合作（简化版）
  createCollaboration(
    initiatorId: string,
    targetId: string,
    type: CollaborationType,
    name: string
  ): Collaboration {
    return this.startCollaboration(
        initiatorId,
        [targetId],
        name,
        type,
        `与 ${targetId} 的合作`,
        1000 // default budget
    );
  }

  // 开始合作
  startCollaboration(
    initiatorId: string,
    participantIds: string[],
    name: string,
    type: CollaborationType,
    description: string,
    budget: number
  ): Collaboration {
    // 初始化与所有参与者的关系
    participantIds.forEach(participantId => {
      this.initializeRelationship(initiatorId, participantId);
    });

    // 创建合作
    const collaboration: Collaboration = {
      id: `collaboration_${Date.now()}`,
      name,
      type,
      initiatorId,
      participants: participantIds,
      status: 'planning',
      startDate: new Date(),
      budget,
      revenue: 0,
      expenses: 0,
      profit: 0,
      description,
      requiredSkills: {},
      progress: 0,
      lastUpdated: new Date()
    };

    this.collaborations.push(collaboration);
    this.socialStatus.collaborationCount += 1;
    this.updateSocialStatus();

    return collaboration;
  }

  // 更新合作进度
  updateCollaborationProgress(collaborationId: string, progress: number): boolean {
    const collaboration = this.collaborations.find(c => c.id === collaborationId);
    if (!collaboration) return false;

    collaboration.progress = Math.max(0, Math.min(100, progress));
    collaboration.lastUpdated = new Date();

    // 检查是否完成
    if (collaboration.progress >= 100) {
      collaboration.status = 'completed';
      collaboration.endDate = new Date();

      // 计算合作收益
      this.calculateCollaborationProfit(collaboration);

      // 更新参与者关系
      collaboration.participants.forEach(participantId => {
        const relationship = this.getRelationshipWith(participantId);
        if (relationship) {
          relationship.trustLevel = Math.min(100, relationship.trustLevel + 10);
          relationship.affectionLevel = Math.min(100, relationship.affectionLevel + 10);
          relationship.sharedExperiences.push(`成功完成合作项目: ${collaboration.name}`);
        }
      });
    }

    this.updateSocialStatus();
    return true;
  }

  // 计算合作收益
  private calculateCollaborationProfit(collaboration: Collaboration): void {
    // 基于合作类型和参与者技能计算收益
    let baseRevenue = collaboration.budget * 1.5; // 基础收益为预算的1.5倍

    // 根据合作类型调整
    switch (collaboration.type) {
      case CollaborationType.BUSINESS:
        baseRevenue *= 2;
        break;
      case CollaborationType.INVESTMENT:
        baseRevenue *= 1.8;
        break;
      case CollaborationType.PROJECT:
        baseRevenue *= 1.5;
        break;
      case CollaborationType.EVENT:
        baseRevenue *= 1.2;
        break;
    }

    // 应用技能加成
    const skillBonus = LifeSkillEffectCalculator.calculateBusinessBonus(
      baseRevenue,
      this.skillManager
    );

    // 计算最终收益
    collaboration.revenue = skillBonus;
    collaboration.expenses = collaboration.budget * 0.8; // 支出为预算的80%
    collaboration.profit = collaboration.revenue - collaboration.expenses;

    // 分配收益给参与者
    if (collaboration.profit > 0) {
      const sharePerParticipant = collaboration.profit / (collaboration.participants.length + 1); // +1 为发起者
      
      // 发起者获得额外份额
      const initiatorShare = sharePerParticipant * 1.5;
      const participantShare = (collaboration.profit - initiatorShare) / collaboration.participants.length;

      // 这里可以添加实际的收益分配逻辑
      console.log(`合作项目 ${collaboration.name} 盈利 ${collaboration.profit.toFixed(2)} 元`);
      console.log(`发起者获得 ${initiatorShare.toFixed(2)} 元`);
      console.log(`每个参与者获得 ${participantShare.toFixed(2)} 元`);
    }
  }

  // 赠送礼物
  giveGift(initiatorId: string, targetId: string, giftName: string, value: number): boolean {
    // 检查经济状况
    if (this.economyManager.getFinancialStatus().cash < value) {
      return false;
    }

    // 执行赠送礼物活动
    this.performSocialActivity(
      initiatorId,
      targetId,
      SocialActivityType.GIFT,
      `赠送${giftName}`
    );

    // 扣除资金
    // 这里可以添加实际的资金扣除逻辑
    console.log(`${initiatorId} 花费 ${value} 元给 ${targetId} 赠送了 ${giftName}`);

    return true;
  }

  // 提供帮助
  offerHelp(initiatorId: string, targetId: string, helpType: string): boolean {
    // 执行帮助活动
    this.performSocialActivity(
      initiatorId,
      targetId,
      SocialActivityType.HELP,
      `提供${helpType}帮助`
    );

    return true;
  }

  // 解决冲突
  resolveConflict(initiatorId: string, targetId: string, resolution: string): boolean {
    const relationship = this.getRelationshipWith(targetId);
    if (!relationship || relationship.type !== RelationshipType.ENEMY) {
      return false;
    }

    // 执行聊天活动来解决冲突
    this.performSocialActivity(
      initiatorId,
      targetId,
      SocialActivityType.CHAT,
      `解决冲突: ${resolution}`
    );

    // 有机会修复关系
    if (relationship.affectionLevel >= 30 && Math.random() < 0.5) {
      this.updateRelationshipType(targetId, RelationshipType.ACQUAINTANCE);
    }

    return true;
  }

  // 获取社交建议
  getSocialAdvice(): string[] {
    const advice: string[] = [];

    // 基于社交状态生成建议
    if (this.socialStatus.socialNetworkSize < 5) {
      advice.push('建议多参加社交活动，扩大社交网络');
    }

    if (this.socialStatus.collaborationCount < 2) {
      advice.push('建议寻找合作机会，与他人一起完成项目');
    }

    if (this.socialStatus.averageAffectionLevel < 50) {
      advice.push('建议增加与朋友的互动，提高好感度');
    }

    if (this.socialStatus.averageTrustLevel < 50) {
      advice.push('建议通过帮助他人来提高信任度');
    }

    // 检查是否有潜在的恋爱机会
    const potentialDates = this.relationships.filter(
      rel => rel.affectionLevel >= 60 && 
             rel.type !== RelationshipType.ROMANTIC && 
             rel.type !== RelationshipType.PARTNER
    );

    if (potentialDates.length > 0) {
      advice.push('建议考虑与好感度高的朋友发展恋爱关系');
    }

    return advice.length > 0 ? advice : ['社交状况良好，继续保持！'];
  }

  // 更新社交状态
  private updateSocialStatus(): void {
    const activeRelationships = this.relationships.filter(r => r.status === RelationshipStatus.ACTIVE);
    
    this.socialStatus.socialNetworkSize = activeRelationships.length;
    this.socialStatus.activeRelationships = activeRelationships.length;

    if (activeRelationships.length > 0) {
      this.socialStatus.averageTrustLevel = activeRelationships
        .reduce((sum, rel) => sum + rel.trustLevel, 0) / activeRelationships.length;
      this.socialStatus.averageAffectionLevel = activeRelationships
        .reduce((sum, rel) => sum + rel.affectionLevel, 0) / activeRelationships.length;
    } else {
      this.socialStatus.averageTrustLevel = 0;
      this.socialStatus.averageAffectionLevel = 0;
    }

    // 计算受欢迎度和声誉
    this.socialStatus.popularity = Math.min(100, 
      activeRelationships.length * 5 + 
      this.socialStatus.collaborationCount * 10 + 
      this.socialStatus.datingCount * 8
    );

    this.socialStatus.reputation = Math.min(100, 
      this.socialStatus.averageTrustLevel * 0.7 + 
      this.socialStatus.averageAffectionLevel * 0.3
    );
  }

  // 获取潜在的朋友推荐
  getFriendRecommendations(agentId: string, limit: number = 5): string[] {
    // 基于好感度和信任度排序，推荐潜在的朋友
    const potentialFriends = this.relationships
      .filter(rel => 
        rel.agentId === agentId && 
        rel.status === RelationshipStatus.ACTIVE && 
        rel.type !== RelationshipType.ENEMY &&
        rel.affectionLevel >= 40 &&
        rel.trustLevel >= 40
      )
      .sort((a, b) => 
        (b.affectionLevel + b.trustLevel) - (a.affectionLevel + a.trustLevel)
      )
      .slice(0, limit)
      .map(rel => rel.targetAgentId);

    return potentialFriends;
  }

  // 获取潜在的合作推荐
  getCollaborationRecommendations(agentId: string, limit: number = 3): string[] {
    // 基于信任度和互动次数排序，推荐潜在的合作伙伴
    const potentialPartners = this.relationships
      .filter(rel => 
        rel.agentId === agentId && 
        rel.status === RelationshipStatus.ACTIVE && 
        rel.type !== RelationshipType.ENEMY &&
        rel.trustLevel >= 60 &&
        rel.interactionCount >= 3
      )
      .sort((a, b) => 
        (b.trustLevel + b.interactionCount) - (a.trustLevel + a.interactionCount)
      )
      .slice(0, limit)
      .map(rel => rel.targetAgentId);

    return potentialPartners;
  }

  // 获取关系历史
  getRelationshipHistory(targetAgentId: string): SocialActivity[] {
    return this.activities.filter(activity => 
      activity.participantId === targetAgentId || activity.initiatorId === targetAgentId
    ).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  // 屏蔽关系
  blockRelationship(targetAgentId: string): boolean {
    const relationship = this.getRelationshipWith(targetAgentId);
    if (!relationship) return false;

    relationship.status = RelationshipStatus.BLOCKED;
    this.updateSocialStatus();
    return true;
  }

  // 解除屏蔽
  unblockRelationship(targetAgentId: string): boolean {
    const relationship = this.getRelationshipWith(targetAgentId);
    if (!relationship || relationship.status !== RelationshipStatus.BLOCKED) return false;

    relationship.status = RelationshipStatus.ACTIVE;
    this.updateSocialStatus();
    return true;
  }
}

// 社交相关工具函数
export function getRelationshipDisplayName(type: RelationshipType): string {
  const typeNames: Record<RelationshipType, string> = {
    [RelationshipType.STRANGER]: '陌生人',
    [RelationshipType.ACQUAINTANCE]: '熟人',
    [RelationshipType.FRIEND]: '朋友',
    [RelationshipType.BEST_FRIEND]: '最好的朋友',
    [RelationshipType.ROMANTIC]: '恋人',
    [RelationshipType.PARTNER]: '伴侣',
    [RelationshipType.FAMILY]: '家人',
    [RelationshipType.ENEMY]: '敌人'
  };
  return typeNames[type] || '未知关系';
}

export function getSocialActivityDisplayName(type: SocialActivityType): string {
  const typeNames: Record<SocialActivityType, string> = {
    [SocialActivityType.CHAT]: '聊天',
    [SocialActivityType.HANG_OUT]: '一起出去玩',
    [SocialActivityType.HELP]: '帮助',
    [SocialActivityType.GIFT]: '赠送礼物',
    [SocialActivityType.COLLABORATION]: '合作',
    [SocialActivityType.DATE]: '约会',
    [SocialActivityType.CONFLICT]: '冲突'
  };
  return typeNames[type] || '未知活动';
}

export function getCollaborationTypeDisplayName(type: CollaborationType): string {
  const typeNames: Record<CollaborationType, string> = {
    [CollaborationType.BUSINESS]: '商业合作',
    [CollaborationType.INVESTMENT]: '投资合作',
    [CollaborationType.PROJECT]: '项目合作',
    [CollaborationType.EVENT]: '活动合作'
  };
  return typeNames[type] || '未知合作类型';
}

export function calculateRelationshipStrength(relationship: Relationship): number {
  // 计算关系强度（0-100）
  return Math.round((relationship.trustLevel + relationship.affectionLevel) / 2);
}

export function getRelationshipStatusEmoji(type: RelationshipType): string {
  const emojiMap: Record<RelationshipType, string> = {
    [RelationshipType.STRANGER]: '👋',
    [RelationshipType.ACQUAINTANCE]: '🤝',
    [RelationshipType.FRIEND]: '👫',
    [RelationshipType.BEST_FRIEND]: '❤️',
    [RelationshipType.ROMANTIC]: '💖',
    [RelationshipType.PARTNER]: '💑',
    [RelationshipType.FAMILY]: '👪',
    [RelationshipType.ENEMY]: '👿'
  };
  return emojiMap[type] || '❓';
}
