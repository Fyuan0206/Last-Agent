export interface ChatParams {
  context: string;
  message: string;
  agentName?: string;
}

/**
 * 调用 SecondMe chat API 进行对话
 */
export async function chat(params: ChatParams): Promise<string> {
  try {
    const { context, message, agentName = "AI代理" } = params;

    // 构建完整的提示
    const prompt = `${context}\n\n${agentName}说：${message}\n\n请以${agentName}的身份回复：`;

    // 这里应该调用 SecondMe chat API
    // 由于是模拟实现，我们返回一个简单的回复
    return generateMockResponse(message, agentName);
  } catch (error) {
    console.error("Chat API error:", error);
    return "抱歉，我现在无法回复。";
  }
}

/**
 * 生成模拟回复（用于开发测试）
 */
function generateMockResponse(message: string, agentName: string): string {
  const responses = [
    "我明白了，让我们合作吧。",
    "我需要更多时间来考虑这个提议。",
    "这个想法不错，但我需要先确保自己的生存。",
    "我不同意这个方案，有更好的选择吗？",
    "我们可以交易资源，但需要公平的条件。",
    "今天的生存环境很艰难，我们需要互相帮助。",
    "我注意到你的资源似乎很充足，愿意分享一些吗？",
    "让我们建立联盟，共同面对城市的挑战。",
    "我需要先收集更多资源才能做出决定。",
    "这个提议很有吸引力，但我需要先评估风险。",
  ];

  // 根据消息内容选择回复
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

  // 随机选择一个回复
  const randomIndex = Math.floor(Math.random() * responses.length);
  return responses[randomIndex];
}

/**
 * 流式聊天（如果需要支持流式响应）
 */
export async function* chatStream(params: ChatParams): AsyncGenerator<string> {
  const response = await chat(params);

  // 模拟流式响应：将回复分成多个部分
  const words = response.split(" ");
  for (let i = 0; i < words.length; i++) {
    yield words.slice(0, i + 1).join(" ");
    await new Promise(resolve => setTimeout(resolve, 100)); // 模拟延迟
  }
}