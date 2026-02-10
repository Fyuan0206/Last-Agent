/**
 * SecondMe 集成工具
 * 基于 SecondMe 最佳实践的集成工具
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface SecondMeUserInfo {
  id: string;
  nickname: string;
  avatar: string;
  shades?: any[];
}

export interface SecondMeChatMessage {
  role: "user" | "assistant";
  content: string;
  context?: string;
}

export interface SecondMeActDecision {
  action: string;
  reasoning: string;
  target?: string;
  resourceAmount?: number;
  message?: string;
}

/**
 * 获取 SecondMe 用户信息
 */
export async function getSecondMeUserInfo(accessToken: string): Promise<SecondMeUserInfo | null> {
  try {
    const response = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/user/info`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      console.error("Failed to get user info:", response.status);
      return null;
    }

    const data = await response.json();
    if (data.code === 0) {
      return data.data;
    }

    return null;
  } catch (error) {
    console.error("Error getting SecondMe user info:", error);
    return null;
  }
}

/**
 * 获取用户兴趣标签 (shades)
 */
export async function getUserShades(accessToken: string): Promise<any[] | null> {
  try {
    const response = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/user/shades`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      console.error("Failed to get user shades:", response.status);
      return null;
    }

    const data = await response.json();
    if (data.code === 0 && data.data.shades) {
      return data.data.shades;
    }

    return null;
  } catch (error) {
    console.error("Error getting user shades:", error);
    return null;
  }
}

/**
 * 使用 SecondMe chat API 进行对话
 */
export async function secondMeChat(params: {
  context: string;
  message: string;
  agentName?: string;
}): Promise<string> {
  try {
    // 在实际项目中，这里应该调用 SecondMe chat API
    // 目前使用模拟实现
    return simulateChatResponse(params.message, params.agentName);
  } catch (error) {
    console.error("SecondMe chat error:", error);
    return "抱歉，我现在无法回复。";
  }
}

/**
 * 使用 SecondMe act API 进行结构化决策
 */
export async function secondMeAct(params: {
  context: string;
  prompt: string;
  schema: any;
}): Promise<SecondMeActDecision> {
  try {
    // 在实际项目中，这里应该调用 SecondMe act API
    // 目前使用模拟实现
    return simulateActDecision(params.schema);
  } catch (error) {
    console.error("SecondMe act error:", error);
    return {
      action: "rest",
      reasoning: "系统错误，选择休息",
    };
  }
}

/**
 * 创建基于用户兴趣的AI代理
 */
export async function createAgentFromSecondMeUser(
  userId: string,
  accessToken: string,
  agentName: string
) {
  try {
    // 获取用户信息和兴趣标签
    const [userInfo, shades] = await Promise.all([
      getSecondMeUserInfo(accessToken),
      getUserShades(accessToken),
    ]);

    if (!userInfo) {
      throw new Error("无法获取用户信息");
    }

    // 构建代理个性
    const personality = shades
      ? JSON.stringify({
          basePersonality: shades.map((shade: any) => shade.name),
          interests: shades,
        })
      : JSON.stringify({ basePersonality: ["探索者"] });

    // 创建代理
    const user = await prisma.user.findUnique({
      where: { secondmeUserId: userId },
    });

    if (!user) {
      throw new Error("用户不存在");
    }

    const agent = await prisma.agent.create({
      data: {
        userId: user.id,
        name: agentName,
        avatar: userInfo.avatar,
        personality,
        health: 100,
        resources: 50,
        socialScore: 50,
        isAlive: true,
        day: 1,
      },
    });

    return agent;
  } catch (error) {
    console.error("Error creating agent from SecondMe user:", error);
    throw error;
  }
}

/**
 * 模拟聊天回复
 */
function simulateChatResponse(message: string, agentName?: string): string {
  const responses = [
    "我明白了，让我们合作吧。",
    "我需要更多时间来考虑这个提议。",
    "这个想法不错，但我需要先确保自己的生存。",
    "我不同意这个方案，有更好的选择吗？",
    "我们可以交易资源，但需要公平的条件。",
    "今天的生存环境很艰难，我们需要互相帮助。",
    "我注意到你的资源似乎很充足，愿意分享一些吗？",
    "让我们建立联盟，共同面对荒岛的挑战。",
    "我需要先收集更多资源才能做出决定。",
    "这个提议很有吸引力，但我需要先评估风险。",
  ];

  const messageLower = message.toLowerCase();

  if (messageLower.includes("合作") || messageLower.includes("联盟")) {
    return "我同意合作！让我们建立联盟，共同生存。";
  } else if (messageLower.includes("交易") || messageLower.includes("交换")) {
    return "我愿意交易资源，你有什么可以提供的？";
  } else if (messageLower.includes("帮助") || messageLower.includes("支援")) {
    return "我可以提供帮助，但需要相应的回报。";
  } else if (messageLower.includes("攻击") || messageLower.includes("战斗")) {
    return "我不建议采取敌对行动，这不利于长期生存。";
  }

  const randomIndex = Math.floor(Math.random() * responses.length);
  return responses[randomIndex];
}

/**
 * 模拟决策
 */
function simulateActDecision(schema: any): SecondMeActDecision {
  if (schema.properties?.action?.enum) {
    const actions = schema.properties.action.enum;
    const randomAction = actions[Math.floor(Math.random() * actions.length)];

    const decision: SecondMeActDecision = {
      action: randomAction,
      reasoning: `基于当前情况，我认为${randomAction}是最佳选择。`,
    };

    if (randomAction === "trade" || randomAction === "attack" || randomAction === "socialize") {
      decision.target = `agent_${Math.floor(Math.random() * 12) + 1}`;
    }

    if (randomAction === "gather" || randomAction === "trade") {
      decision.resourceAmount = Math.floor(Math.random() * 20) + 5;
    }

    if (randomAction === "socialize") {
      const messages = [
        "你好，最近怎么样？",
        "我们需要合作才能生存下去。",
        "你有什么资源可以交易吗？",
        "今天的天气真糟糕，希望我们能坚持下去。",
        "我注意到你的营地位置很好。",
      ];
      decision.message = messages[Math.floor(Math.random() * messages.length)];
    }

    return decision;
  }

  return {
    action: "rest",
    reasoning: "需要更多时间观察情况",
  };
}

/**
 * 验证 SecondMe 访问令牌
 */
export async function validateSecondMeToken(accessToken: string): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/user/info`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.ok;
  } catch (error) {
    console.error("Error validating SecondMe token:", error);
    return false;
  }
}

/**
 * 刷新 SecondMe 访问令牌
 */
export async function refreshSecondMeToken(refreshToken: string): Promise<{
  access_token: string;
  refresh_token: string;
  expires_in: number;
} | null> {
  try {
    const response = await fetch(process.env.SECONDME_TOKEN_ENDPOINT!, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: process.env.SECONDME_CLIENT_ID!,
        client_secret: process.env.SECONDME_CLIENT_SECRET!,
      }),
    });

    if (!response.ok) {
      console.error("Failed to refresh token:", response.status);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Error refreshing SecondMe token:", error);
    return null;
  }
}