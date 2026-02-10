// 测试游戏引擎的脚本
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testGameEngine() {
  console.log('Testing Game Engine...\n');

  try {
    // 1. 检查数据库连接
    console.log('1. Testing database connection...');
    const agentCount = await prisma.agent.count();
    console.log(`   Connected successfully. Found ${agentCount} agents.\n`);

    // 2. 创建测试代理（如果不存在）
    console.log('2. Creating test agents if needed...');
    const testAgents = [
      {
        name: '测试代理A',
        personality: JSON.stringify({ brave: 80, friendly: 60, cautious: 40 }),
        health: 100,
        resources: 50,
        socialScore: 50,
        isAlive: true,
        day: 1,
      },
      {
        name: '测试代理B',
        personality: JSON.stringify({ brave: 40, friendly: 80, cautious: 60 }),
        health: 100,
        resources: 50,
        socialScore: 50,
        isAlive: true,
        day: 1,
      },
    ];

    for (const agentData of testAgents) {
      const existing = await prisma.agent.findFirst({
        where: { name: agentData.name },
      });

      if (!existing) {
        // 创建测试用户
        const testUser = await prisma.user.create({
          data: {
            secondmeUserId: `test_${Date.now()}_${Math.random()}`,
            accessToken: 'test_token',
            refreshToken: 'test_refresh_token',
            tokenExpiresAt: new Date(Date.now() + 3600000),
          },
        });

        await prisma.agent.create({
          data: {
            ...agentData,
            userId: testUser.id,
          },
        });
        console.log(`   Created agent: ${agentData.name}`);
      } else {
        console.log(`   Agent already exists: ${agentData.name}`);
      }
    }
    console.log();

    // 3. 测试游戏引擎模块
    console.log('3. Testing game engine modules...');

    // 动态导入ES模块
    const { GameEngine } = await import('../src/lib/game-engine.js');
    const gameEngine = GameEngine.getInstance();

    // 初始化游戏
    const gameState = await gameEngine.initializeGame();
    console.log(`   Game initialized: Day ${gameState.currentDay}/${gameState.totalDays}`);
    console.log(`   Active agents: ${gameState.agents.filter(a => a.isAlive).length}\n`);

    // 4. 测试推进一天
    console.log('4. Testing day advancement...');
    const result = await gameEngine.advanceDay();
    console.log(`   Day advanced to: ${result.gameState.currentDay}`);
    console.log(`   Decisions made: ${result.decisions.length}`);
    console.log(`   Agents alive: ${result.gameState.agents.filter(a => a.isAlive).length}\n`);

    // 5. 测试AI助手
    console.log('5. Testing AI assistant...');
    const { AIAssistant } = await import('../src/lib/ai-assistant.js');
    const aiAssistant = AIAssistant.getInstance();

    const aliveAgents = result.gameState.agents.filter(a => a.isAlive);
    if (aliveAgents.length >= 2) {
      const agent1 = aliveAgents[0];
      const agent2 = aliveAgents[1];

      const conversation = {
        agentId: agent1.id,
        targetAgentId: agent2.id,
        context: '城市生存第1天，需要建立合作关系',
        message: '你好，我们合作吧？',
      };

      const response = await aiAssistant.processConversation(conversation);
      console.log(`   AI Response: ${response.response.substring(0, 50)}...\n`);
    }

    // 6. 清理测试数据
    console.log('6. Cleaning up test data...');
    await prisma.agent.deleteMany({
      where: {
        name: {
          in: testAgents.map(a => a.name),
        },
      },
    });

    // 删除测试用户
    await prisma.user.deleteMany({
      where: {
        secondmeUserId: {
          startsWith: 'test_',
        },
      },
    });

    console.log('   Test data cleaned up.\n');

    console.log('✅ All tests passed!');
    console.log('\nGame engine is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// 运行测试
if (require.main === module) {
  testGameEngine().catch(console.error);
}

module.exports = { testGameEngine };