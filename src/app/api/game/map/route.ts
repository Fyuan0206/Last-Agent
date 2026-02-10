import { GameEngine } from "@/lib/game-engine";
import { NextResponse } from "next/server";

const gameEngine = GameEngine.getInstance();

/**
 * 获取游戏地图信息
 */
export async function GET(request: Request) {
  try {
    // 初始化游戏状态（如果尚未初始化）
    if (!gameEngine.getGameState()) {
      await gameEngine.initializeGame();
    }

    const gameState = gameEngine.getGameState();
    if (!gameState) {
      return NextResponse.json({ error: "游戏状态未初始化" }, { status: 500 });
    }

    // 获取城市地图信息
    const cityMap = gameState.cityMap;
    const regions = cityMap.regions;

    // 转换地图数据为前端可用格式
    const mapData = {
      width: cityMap.width,
      height: cityMap.height,
      selectedCity: gameState.selectedCity,
      regions: regions.map(region => ({
        id: region.id,
        name: region.name,
        x: region.x,
        y: region.y,
        width: region.width,
        height: region.height,
        zoneType: region.zoneType,
        resources: region.resources,
        economicActivity: region.averageIncome, // Mapped from averageIncome
        populationDensity: region.populationDensity,
        infrastructureLevel: region.buildingLevel, // Mapped from buildingLevel
        landmarks: region.facilities, // Mapped from facilities
      })),
    };

    return NextResponse.json(mapData);
  } catch (error) {
    console.error("获取地图信息错误:", error);
    return NextResponse.json({ error: "获取地图信息失败" }, { status: 500 });
  }
}

/**
 * 选择城市
 */
export async function POST(request: Request) {
  try {
    const { cityName } = await request.json();
    
    if (!cityName) {
      return NextResponse.json({ error: "城市名称不能为空" }, { status: 400 });
    }

    // 选择城市并初始化游戏
    const gameState = await gameEngine.selectCity(cityName);

    return NextResponse.json({ 
      success: true, 
      selectedCity: gameState.selectedCity,
      message: `成功选择城市: ${cityName}` 
    });
  } catch (error) {
    console.error("选择城市错误:", error);
    return NextResponse.json({ error: "选择城市失败" }, { status: 500 });
  }
}
