export interface ActionControl {
  type: "object" | "array" | "string" | "number" | "boolean" | "enum";
  description: string;
  properties?: Record<string, ActionControl>;
  items?: ActionControl;
  enum?: string[];
  required?: string[];
}

export interface SocialDecision {
  action: "ally" | "betray" | "trade" | "ignore";
  targetAgent: string;
  reason: string;
}

export interface ResourceDecision {
  foodAction: "hoard" | "share" | "trade";
  waterAction: "hoard" | "share" | "trade";
  toolsAction: "keep" | "lend" | "trade";
  reason: string;
}

export interface EnvironmentDecision {
  response: "seek_shelter" | "help_others" | "ignore";
  priority: "survival" | "relationships" | "resources";
  reason: string;
}

// Action control schemas for different decision types
export const socialDecisionSchema: ActionControl = {
  type: "object",
  description: "AI 代理的社交决策：决定是否与特定代理结盟、背叛或交易",
  properties: {
    action: {
      type: "enum",
      description: "采取的社交行动",
      enum: ["ally", "betray", "trade", "ignore"],
    },
    targetAgent: {
      type: "string",
      description: "目标代理的 ID 或名称",
    },
    reason: {
      type: "string",
      description: "做出此决策的原因",
    },
  },
  required: ["action", "targetAgent", "reason"],
};

export const resourceDecisionSchema: ActionControl = {
  type: "object",
  description: "AI 代理的资源管理决策：如何分配和消耗食物、水、工具等",
  properties: {
    foodAction: {
      type: "enum",
      description: "对食物的处理方式",
      enum: ["hoard", "share", "trade"],
    },
    waterAction: {
      type: "enum",
      description: "对水的处理方式",
      enum: ["hoard", "share", "trade"],
    },
    toolsAction: {
      type: "enum",
      description: "对工具的处理方式",
      enum: ["keep", "lend", "trade"],
    },
    reason: {
      type: "string",
      description: "做出此决策的原因",
    },
  },
  required: ["foodAction", "waterAction", "toolsAction", "reason"],
};

export const environmentDecisionSchema: ActionControl = {
  type: "object",
  description: "AI 代理对环境事件的应对决策：如何应对暴风雨、疾病等事件",
  properties: {
    response: {
      type: "enum",
      description: "应对方式",
      enum: ["seek_shelter", "help_others", "ignore"],
    },
    priority: {
      type: "enum",
      description: "优先考虑的因素",
      enum: ["survival", "relationships", "resources"],
    },
    reason: {
      type: "string",
      description: "做出此决策的原因",
    },
  },
  required: ["response", "priority", "reason"],
};

export const audienceInteractionSchema: ActionControl = {
  type: "object",
  description: "AI 代理对观众互动提议的决策：是否接受观众的干扰提议",
  properties: {
    accept: {
      type: "boolean",
      description: "是否接受观众的干扰提议",
    },
    reason: {
      type: "string",
      description: "接受或拒绝的原因",
    },
  },
  required: ["accept", "reason"],
};

// Parse SSE stream response
export async function* parseActStream(stream: ReadableStream): AsyncGenerator<any> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            yield parsed;
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export interface ActParams {
  context: string;
  prompt: string;
  schema: any;
}

/**
 * 调用 SecondMe act API 进行结构化决策
 */
export async function act(params: ActParams): Promise<any> {
  try {
    const { context, prompt, schema } = params;

    // 构建完整的提示
    const fullPrompt = `${context}\n\n${prompt}\n\n请根据以下JSON Schema格式返回决策结果：\n${JSON.stringify(schema, null, 2)}`;

    // 这里应该调用 SecondMe act API
    // 由于是模拟实现，我们返回一个模拟的决策结果
    return generateMockDecision(schema);
  } catch (error) {
    console.error("Act API error:", error);
    // 返回默认决策
    return {
      action: "rest",
      reasoning: "系统错误，选择休息",
    };
  }
}

/**
 * 生成模拟决策（用于开发测试）
 */
function generateMockDecision(schema: any): any {
  // 根据schema生成合适的决策
  if (schema.properties?.action?.enum) {
    const actions = schema.properties.action.enum;
    const randomAction = actions[Math.floor(Math.random() * actions.length)];

    const decision: any = {
      action: randomAction,
      reasoning: `基于当前情况，我认为${randomAction}是最佳选择。`,
    };

    // 根据动作类型添加额外字段
    if (randomAction === "trade" || randomAction === "attack" || randomAction === "socialize") {
      // 需要目标代理
      decision.target = `agent_${Math.floor(Math.random() * 12) + 1}`;
    }

    if (randomAction === "gather" || randomAction === "trade") {
      // 需要资源数量
      decision.resourceAmount = Math.floor(Math.random() * 20) + 5;
    }

    if (randomAction === "socialize") {
      // 需要消息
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

  // 默认决策
  return {
    action: "rest",
    reasoning: "需要更多时间观察情况",
  };
}
