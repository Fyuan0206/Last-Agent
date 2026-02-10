// 交易系统核心逻辑

import { GameItem } from './map';
import { LifeSkillManager, LifeSkillEffectCalculator, SkillEffectType } from './skills';
import { ItemManager } from './crafting';

// 交易状态
export enum TradeStatus {
  PENDING = 'pending',     // 待处理
  ACCEPTED = 'accepted',   // 已接受
  REJECTED = 'rejected',   // 已拒绝
  COMPLETED = 'completed', // 已完成
  CANCELLED = 'cancelled'  // 已取消
}

// 交易请求
export interface TradeRequest {
  id: string;
  senderId: string;
  receiverId: string;
  senderItems: Record<string, number>; // 发送方提供的物品
  receiverItems: Record<string, number>; // 接收方需要提供的物品
  senderMessage: string;
  status: TradeStatus;
  createdAt: string;
  updatedAt: string;
}

// 交易结果
export interface TradeResult {
  success: boolean;
  message: string;
  tradeId?: string;
  senderInventory?: Record<string, number>;
  receiverInventory?: Record<string, number>;
}

// 交易管理器类
export class TradingManager {
  private itemManager: ItemManager;
  private tradeRequests: Map<string, TradeRequest>;

  constructor(itemManager: ItemManager) {
    this.itemManager = itemManager;
    this.tradeRequests = new Map();
  }

  // 创建交易请求
  createTradeRequest(
    senderId: string,
    receiverId: string,
    senderItems: Record<string, number>,
    receiverItems: Record<string, number>,
    senderMessage: string = ''
  ): TradeRequest {
    const tradeId = `trade_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    
    const tradeRequest: TradeRequest = {
      id: tradeId,
      senderId,
      receiverId,
      senderItems,
      receiverItems,
      senderMessage,
      status: TradeStatus.PENDING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.tradeRequests.set(tradeId, tradeRequest);
    return tradeRequest;
  }

  // 获取交易请求
  getTradeRequest(tradeId: string): TradeRequest | undefined {
    return this.tradeRequests.get(tradeId);
  }

  // 获取代理的交易请求
  getAgentTradeRequests(agentId: string): TradeRequest[] {
    return Array.from(this.tradeRequests.values()).filter(trade => 
      trade.senderId === agentId || trade.receiverId === agentId
    );
  }

  // 获取待处理的交易请求
  getPendingTradeRequests(agentId: string): TradeRequest[] {
    return Array.from(this.tradeRequests.values()).filter(trade => 
      trade.receiverId === agentId && trade.status === TradeStatus.PENDING
    );
  }

  // 计算交易价值
  calculateTradeValue(items: Record<string, number>): number {
    let totalValue = 0;
    
    Object.entries(items).forEach(([itemId, quantity]) => {
      const item = this.itemManager.getItem(itemId);
      if (item) {
        totalValue += item.value * quantity;
      }
    });
    
    return totalValue;
  }

  // 评估交易公平性
  evaluateTradeFairness(
    senderItems: Record<string, number>,
    receiverItems: Record<string, number>
  ): {
    senderValue: number;
    receiverValue: number;
    fairness: number; // 0-100
    message: string;
  } {
    const senderValue = this.calculateTradeValue(senderItems);
    const receiverValue = this.calculateTradeValue(receiverItems);
    
    if (senderValue === 0 && receiverValue === 0) {
      return {
        senderValue: 0,
        receiverValue: 0,
        fairness: 0,
        message: '交易物品价值为零'
      };
    }
    
    const fairness = Math.min(100, Math.round((Math.min(senderValue, receiverValue) / Math.max(senderValue, receiverValue)) * 100));
    
    let message = '';
    if (fairness >= 90) {
      message = '交易非常公平';
    } else if (fairness >= 70) {
      message = '交易比较公平';
    } else if (fairness >= 50) {
      message = '交易基本公平';
    } else if (fairness >= 30) {
      message = '交易不太公平';
    } else {
      message = '交易非常不公平';
    }
    
    return {
      senderValue,
      receiverValue,
      fairness,
      message
    };
  }

  // 执行交易
  executeTrade(
    tradeId: string,
    senderInventory: Record<string, number>,
    receiverInventory: Record<string, number>,
    senderSkills: LifeSkillManager,
    receiverSkills: LifeSkillManager
  ): TradeResult {
    const trade = this.tradeRequests.get(tradeId);
    if (!trade || trade.status !== TradeStatus.PENDING) {
      return {
        success: false,
        message: '无效的交易请求'
      };
    }

    // 检查发送方物品是否足够
    for (const [itemId, quantity] of Object.entries(trade.senderItems)) {
      const available = senderInventory[itemId] || 0;
      if (available < quantity) {
        return {
          success: false,
          message: `发送方 ${this.getItemName(itemId)} 不足`
        };
      }
    }

    // 检查接收方物品是否足够
    for (const [itemId, quantity] of Object.entries(trade.receiverItems)) {
      const available = receiverInventory[itemId] || 0;
      if (available < quantity) {
        return {
          success: false,
          message: `接收方 ${this.getItemName(itemId)} 不足`
        };
      }
    }

    // 计算交易效率（基于交易技能）
    const senderEfficiency = LifeSkillEffectCalculator.calculateTradingEfficiency(1, senderSkills);
    const receiverEfficiency = LifeSkillEffectCalculator.calculateTradingEfficiency(1, receiverSkills);
    const tradeEfficiency = (senderEfficiency + receiverEfficiency) / 2;

    // 应用交易效率（可能影响物品数量）
    const finalSenderItems = this.applyEfficiency(trade.senderItems, tradeEfficiency);
    const finalReceiverItems = this.applyEfficiency(trade.receiverItems, tradeEfficiency);

    // 更新库存
    const newSenderInventory = { ...senderInventory };
    const newReceiverInventory = { ...receiverInventory };

    // 发送方失去物品，获得接收方的物品
    for (const [itemId, quantity] of Object.entries(finalSenderItems)) {
      newSenderInventory[itemId] = (newSenderInventory[itemId] || 0) - quantity;
      if (newSenderInventory[itemId] < 0) newSenderInventory[itemId] = 0;
    }

    for (const [itemId, quantity] of Object.entries(finalReceiverItems)) {
      newSenderInventory[itemId] = (newSenderInventory[itemId] || 0) + quantity;
    }

    // 接收方失去物品，获得发送方的物品
    for (const [itemId, quantity] of Object.entries(finalReceiverItems)) {
      newReceiverInventory[itemId] = (newReceiverInventory[itemId] || 0) - quantity;
      if (newReceiverInventory[itemId] < 0) newReceiverInventory[itemId] = 0;
    }

    for (const [itemId, quantity] of Object.entries(finalSenderItems)) {
      newReceiverInventory[itemId] = (newReceiverInventory[itemId] || 0) + quantity;
    }

    // 更新交易状态
    trade.status = TradeStatus.COMPLETED;
    trade.updatedAt = new Date().toISOString();
    this.tradeRequests.set(tradeId, trade);

    return {
      success: true,
      message: '交易完成',
      tradeId,
      senderInventory: newSenderInventory,
      receiverInventory: newReceiverInventory
    };
  }

  // 应用交易效率
  private applyEfficiency(
    items: Record<string, number>,
    efficiency: number
  ): Record<string, number> {
    const result: Record<string, number> = {};
    
    Object.entries(items).forEach(([itemId, quantity]) => {
      const finalQuantity = Math.max(1, Math.round(quantity * efficiency));
      result[itemId] = finalQuantity;
    });
    
    return result;
  }

  // 接受交易
  acceptTrade(tradeId: string): boolean {
    const trade = this.tradeRequests.get(tradeId);
    if (!trade || trade.status !== TradeStatus.PENDING) {
      return false;
    }

    trade.status = TradeStatus.ACCEPTED;
    trade.updatedAt = new Date().toISOString();
    this.tradeRequests.set(tradeId, trade);
    return true;
  }

  // 拒绝交易
  rejectTrade(tradeId: string): boolean {
    const trade = this.tradeRequests.get(tradeId);
    if (!trade || trade.status !== TradeStatus.PENDING) {
      return false;
    }

    trade.status = TradeStatus.REJECTED;
    trade.updatedAt = new Date().toISOString();
    this.tradeRequests.set(tradeId, trade);
    return true;
  }

  // 取消交易
  cancelTrade(tradeId: string, agentId: string): boolean {
    const trade = this.tradeRequests.get(tradeId);
    if (!trade || (trade.status !== TradeStatus.PENDING && trade.status !== TradeStatus.ACCEPTED)) {
      return false;
    }

    // 只有发送方可以取消
    if (trade.senderId !== agentId) {
      return false;
    }

    trade.status = TradeStatus.CANCELLED;
    trade.updatedAt = new Date().toISOString();
    this.tradeRequests.set(tradeId, trade);
    return true;
  }

  // 获取物品名称
  private getItemName(itemId: string): string {
    const item = this.itemManager.getItem(itemId);
    return item?.name || itemId;
  }

  // 生成交易建议
  generateTradeSuggestion(
    senderId: string,
    receiverId: string,
    senderInventory: Record<string, number>,
    receiverInventory: Record<string, number>,
    desiredItems: Record<string, number>
  ): {
    suggestedTrade: TradeRequest;
    evaluation: {
      senderValue: number;
      receiverValue: number;
      fairness: number;
      message: string;
    };
  } {
    // 计算发送方可以提供的物品
    const senderItems: Record<string, number> = {};
    const receiverItems: Record<string, number> = {};

    // 尝试匹配接收方想要的物品
    Object.entries(desiredItems).forEach(([itemId, desiredQuantity]) => {
      const available = senderInventory[itemId] || 0;
      const canProvide = Math.min(available, desiredQuantity);
      if (canProvide > 0) {
        senderItems[itemId] = canProvide;
      }
    });

    // 计算价值并要求相应的物品
    const senderValue = this.calculateTradeValue(senderItems);
    let remainingValue = senderValue;

    // 从接收方库存中选择价值相近的物品
    const valuableItems = Object.entries(receiverInventory)
      .map(([itemId, quantity]) => {
        const item = this.itemManager.getItem(itemId);
        return { itemId, quantity, value: item?.value || 0 };
      })
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);

    for (const item of valuableItems) {
      if (remainingValue <= 0) break;
      
      const itemValue = item.value;
      const maxQuantity = Math.min(item.quantity, Math.floor(remainingValue / itemValue));
      
      if (maxQuantity > 0) {
        receiverItems[item.itemId] = maxQuantity;
        remainingValue -= itemValue * maxQuantity;
      }
    }

    // 创建交易请求
    const tradeRequest = this.createTradeRequest(
      senderId,
      receiverId,
      senderItems,
      receiverItems,
      '系统生成的交易建议'
    );

    // 评估交易公平性
    const evaluation = this.evaluateTradeFairness(senderItems, receiverItems);

    return {
      suggestedTrade: tradeRequest,
      evaluation
    };
  }

  // 获取交易历史
  getTradeHistory(agentId: string, limit: number = 20): TradeRequest[] {
    return Array.from(this.tradeRequests.values())
      .filter(trade => 
        (trade.senderId === agentId || trade.receiverId === agentId) &&
        (trade.status === TradeStatus.COMPLETED || trade.status === TradeStatus.REJECTED || trade.status === TradeStatus.CANCELLED)
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, limit);
  }
}

// 交易相关工具函数
export function formatTradeItems(
  items: Record<string, number>,
  itemManager: ItemManager
): string {
  return Object.entries(items)
    .map(([itemId, quantity]) => {
      const item = itemManager.getItem(itemId);
      const itemName = item?.name || itemId;
      return `${itemName} × ${quantity}`;
    })
    .join(', ');
}

export function calculateTradeValue(
  items: Record<string, number>,
  itemManager: ItemManager
): number {
  let totalValue = 0;
  
  Object.entries(items).forEach(([itemId, quantity]) => {
    const item = itemManager.getItem(itemId);
    if (item) {
      totalValue += item.value * quantity;
    }
  });
  
  return totalValue;
}

export function isTradeFair(
  senderItems: Record<string, number>,
  receiverItems: Record<string, number>,
  itemManager: ItemManager
): boolean {
  const senderValue = calculateTradeValue(senderItems, itemManager);
  const receiverValue = calculateTradeValue(receiverItems, itemManager);
  
  if (senderValue === 0 || receiverValue === 0) {
    return false;
  }
  
  const fairnessRatio = Math.min(senderValue, receiverValue) / Math.max(senderValue, receiverValue);
  return fairnessRatio >= 0.5; // 至少50%的公平性
}
