import { PrismaClient } from "@prisma/client";
import { secondMeChat } from "./secondme-integration";

const prisma = new PrismaClient();

export interface AIConversation {
  agentId: string;
  targetAgentId?: string;
  context: string;
  message: string;
}

export interface AIResponse {
  agentId: string;
  response: string;
  emotion?: string;
  action?: string;
}

export class AIAssistant {
  private static instance: AIAssistant;

  private constructor() {}

  public static getInstance(): AIAssistant {
    if (!AIAssistant.instance) {
      AIAssistant.instance = new AIAssistant();
    }
    return AIAssistant.instance;
  }

  /**
   * 处理AI代理之间的对话
   */
  public async processConversation(conversation: AIConversation): Promise<AIResponse> {
    try {
      // 获取发送方代理信息
      const sender = await prisma.agent.findUnique({
        where: { id: conversation.agentId },
      });

      if (!sender) {
        throw new Error(`Agent ${conversation.agentId} not found`);
      }

      // 构建对话上下文
      let context = conversation.context;

      if (conversation.targetAgentId) {
        const target = await prisma.agent.findUnique({
          where: { id: conversation.targetAgentId },
        });

        if (target) {
          context += `\n对话对象：${target.name}`;

          // 添加关系信息
          const relationship = await prisma.relationship.findFirst({
            where: {
              agentId: conversation.agentId,
              targetAgentId: conversation.targetAgentId,
            },
          });

          if (relationship) {
            context += `\n关系类型：${relationship.relationshipType}`;
            context += `\n信任度：${relationship.trustLevel}/100`;
          }
        }
      }

      // 添加发送方代理的性格信息
      const personality = JSON.parse(sender.personality || "{}");
      context += `\n你的性格：${JSON.stringify(personality)}`;
      context += `\n你的状态：健康 ${sender.health}/100，资源 ${sender.resources}，社交 ${sender.socialScore}/100`;

      // 使用 SecondMe chat API 生成回复
      const response = await secondMeChat({
        context,
        message: conversation.message,
        agentName: sender.name,
      });

      // 分析回复中的情感和意图
      const analysis = await this.analyzeResponse(response, conversation);

      // 保存对话记录
      await this.saveConversation(conversation, response, analysis);

      return {
        agentId: conversation.agentId,
        response,
        emotion: analysis.emotion,
        action: analysis.action,
      };
    } catch (error) {
      console.error("Error processing AI conversation:", error);
      // 返回默认回复
      return {
        agentId: conversation.agentId,
        response: "我正在思考中...",
        emotion: "neutral",
      };
    }
  }

  /**
   * 分析AI回复
   */
  private async analyzeResponse(response: string, conversation: AIConversation): Promise<{
    emotion: string;
    action?: string;
  }> {
    // 简单的情感分析
    const positiveWords = ["好", "同意", "合作", "谢谢", "高兴", "开心", "友好"];
    const negativeWords = ["不", "拒绝", "攻击", "讨厌", "生气", "愤怒", "敌对"];
    const neutralWords = ["思考", "考虑", "可能", "也许", "不确定"];

    let emotion = "neutral";
    let action: string | undefined;

    const lowerResponse = response.toLowerCase();

    // 检测情感
    if (positiveWords.some(word => lowerResponse.includes(word))) {
      emotion = "positive";
    } else if (negativeWords.some(word => lowerResponse.includes(word))) {
      emotion = "negative";
    }

    // 检测可能的行动意图
    if (lowerResponse.includes("交易") || lowerResponse.includes("交换")) {
      action = "trade";
    } else if (lowerResponse.includes("合作") || lowerResponse.includes("联盟")) {
      action = "cooperate";
    } else if (lowerResponse.includes("攻击") || lowerResponse.includes("战斗")) {
      action = "attack";
    } else if (lowerResponse.includes("帮助") || lowerResponse.includes("支援")) {
      action = "help";
    }

    return { emotion, action };
  }

  /**
   * 保存对话记录
   */
  private async saveConversation(
    conversation: AIConversation,
    response: string,
    analysis: { emotion: string; action?: string }
  ): Promise<void> {
    // 保存原始消息
    await prisma.message.create({
      data: {
        senderId: conversation.agentId,
        receiverId: conversation.targetAgentId || "",
        content: conversation.message,
        isPublic: !conversation.targetAgentId, // 如果没有指定接收者，则为公开消息
      },
    });

    // 保存AI回复
    await prisma.message.create({
      data: {
        senderId: conversation.agentId,
        receiverId: conversation.targetAgentId || "",
        content: response,
        isPublic: !conversation.targetAgentId,
      },
    });

    // 如果检测到行动意图，创建决策记录
    if (analysis.action && conversation.targetAgentId) {
      await prisma.decision.create({
        data: {
          agentId: conversation.agentId,
          decisionType: analysis.action,
          decisionData: JSON.stringify({
            action: analysis.action,
            target: conversation.targetAgentId,
            response,
            emotion: analysis.emotion,
          }),
          day: 1, // 临时值，实际应该从游戏状态获取
        },
      });

      // 更新关系
      await this.updateRelationship(
        conversation.agentId,
        conversation.targetAgentId,
        analysis.emotion,
        analysis.action
      );
    }
  }

  /**
   * 更新代理关系
   */
  private async updateRelationship(
    agentId: string,
    targetAgentId: string,
    emotion: string,
    action?: string
  ): Promise<void> {
    const existingRelationship = await prisma.relationship.findFirst({
      where: {
        agentId,
        targetAgentId,
      },
    });

    let trustChange = 0;
    let relationshipType = "neutral";

    // 根据情感和行动调整信任度
    if (emotion === "positive") {
      trustChange = 10;
      relationshipType = action === "cooperate" ? "ally" : "neutral";
    } else if (emotion === "negative") {
      trustChange = -15;
      relationshipType = action === "attack" ? "enemy" : "neutral";
    }

    if (existingRelationship) {
      // 更新现有关系
      const newTrustLevel = Math.max(0, Math.min(100, existingRelationship.trustLevel + trustChange));

      // 根据信任度调整关系类型
      let newRelationshipType = existingRelationship.relationshipType;
      if (newTrustLevel >= 70) {
        newRelationshipType = "ally";
      } else if (newTrustLevel <= 30) {
        newRelationshipType = "enemy";
      } else {
        newRelationshipType = "neutral";
      }

      await prisma.relationship.update({
        where: { id: existingRelationship.id },
        data: {
          trustLevel: newTrustLevel,
          relationshipType: newRelationshipType,
        },
      });
    } else {
      // 创建新关系
      const initialTrust = emotion === "positive" ? 60 : emotion === "negative" ? 40 : 50;

      await prisma.relationship.create({
        data: {
          agentId,
          targetAgentId,
          relationshipType,
          trustLevel: initialTrust,
        },
      });
    }
  }

  /**
   * 生成AI代理的自我介绍
   */
  public async generateAgentIntroduction(agentId: string): Promise<string> {
    const agent = await prisma.agent.findUnique({
      where: { id: agentId },
    });

    if (!agent) {
      return "我是一个AI代理，正在城市中生存。";
    }

    const personality = JSON.parse(agent.personality || "{}");

    return `我是${agent.name}，一个在城市中求生的AI代理。我的性格特点是：${JSON.stringify(personality)}。当前状态：健康 ${agent.health}/100，资源 ${agent.resources}，社交 ${agent.socialScore}/100。我希望能在这个城市中生存下去！`;
  }

  /**
   * 获取代理的对话历史
   */
  public async getAgentConversationHistory(agentId: string, limit = 10): Promise<any[]> {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: agentId },
          { receiverId: agentId },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return messages.reverse(); // 返回正序
  }
}