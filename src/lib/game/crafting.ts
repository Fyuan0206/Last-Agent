// 物品制作系统核心逻辑

import { ItemType, GameItem, CraftingRecipe } from './map';
import { LifeSkillManager, LifeSkillEffectCalculator, SkillEffectType } from './skills';

// 基础物品定义
export const BASE_ITEMS: GameItem[] = [
  // 工具类
  {
    id: 'item_axe',
    name: '石斧',
    type: ItemType.TOOL,
    description: '基础伐木工具，提高木材采集效率',
    value: 50,
    durability: 100,
    effects: {
      gathering_efficiency: 20
    },
    craftable: true,
    stackable: false,
    maxStack: 1
  },
  {
    id: 'item_pickaxe',
    name: '石镐',
    type: ItemType.TOOL,
    description: '基础采矿工具，提高石头和金属采集效率',
    value: 60,
    durability: 120,
    effects: {
      gathering_efficiency: 15,
      mining_bonus: 25
    },
    craftable: true,
    stackable: false,
    maxStack: 1
  },
  {
    id: 'item_fishing_rod',
    name: '钓鱼竿',
    type: ItemType.TOOL,
    description: '钓鱼工具，提高钓鱼成功率',
    value: 40,
    durability: 80,
    effects: {
      fishing_bonus: 30
    },
    craftable: true,
    stackable: false,
    maxStack: 1
  },
  
  // 武器类
  {
    id: 'item_spear',
    name: '长矛',
    type: ItemType.WEAPON,
    description: '基础狩猎武器，提高狩猎成功率',
    value: 70,
    durability: 150,
    effects: {
      hunting_bonus: 25
    },
    craftable: true,
    stackable: false,
    maxStack: 1
  },
  
  // 食物类
  {
    id: 'item_cooked_meat',
    name: '熟肉',
    type: ItemType.FOOD,
    description: '烹饪过的肉，提供更多营养',
    value: 25,
    effects: {
      health: 20,
      energy: 15
    },
    craftable: true,
    stackable: true,
    maxStack: 20
  },
  {
    id: 'item_herb_salad',
    name: '草药沙拉',
    type: ItemType.FOOD,
    description: '营养丰富的草药沙拉',
    value: 20,
    effects: {
      health: 15,
      energy: 10
    },
    craftable: true,
    stackable: true,
    maxStack: 15
  },
  
  // 药物类
  {
    id: 'item_healing_potion',
    name: '治疗药水',
    type: ItemType.MEDICINE,
    description: '恢复健康值的药水',
    value: 80,
    effects: {
      health: 50
    },
    craftable: true,
    stackable: true,
    maxStack: 10
  },
  {
    id: 'item_energy_potion',
    name: '能量药水',
    type: ItemType.MEDICINE,
    description: '恢复能量的药水',
    value: 60,
    effects: {
      energy: 40
    },
    craftable: true,
    stackable: true,
    maxStack: 10
  },
  
  // 材料类
  {
    id: 'item_wood',
    name: '木材',
    type: ItemType.MATERIAL,
    description: '基础建筑和制作材料',
    value: 5,
    craftable: false,
    stackable: true,
    maxStack: 100
  },
  {
    id: 'item_stone',
    name: '石头',
    type: ItemType.MATERIAL,
    description: '基础建筑和制作材料',
    value: 8,
    craftable: false,
    stackable: true,
    maxStack: 80
  },
  {
    id: 'item_metal',
    name: '金属',
    type: ItemType.MATERIAL,
    description: '高级制作材料',
    value: 15,
    craftable: false,
    stackable: true,
    maxStack: 50
  },
  {
    id: 'item_herb',
    name: '草药',
    type: ItemType.MATERIAL,
    description: '制作药物的材料',
    value: 7,
    craftable: false,
    stackable: true,
    maxStack: 60
  },
  {
    id: 'item_crystal',
    name: '水晶',
    type: ItemType.MATERIAL,
    description: '稀有制作材料',
    value: 20,
    craftable: false,
    stackable: true,
    maxStack: 30
  },
  
  // 特殊物品
  {
    id: 'item_campfire',
    name: '营火',
    type: ItemType.SPECIAL,
    description: '可以烹饪食物和提供温暖',
    value: 100,
    durability: 200,
    effects: {
      cooking_bonus: 40,
      warmth: 30
    },
    craftable: true,
    stackable: false,
    maxStack: 1
  },
  {
    id: 'item_shelter',
    name: '简易庇护所',
    type: ItemType.SPECIAL,
    description: '提供休息和保护的庇护所',
    value: 150,
    durability: 300,
    effects: {
      rest_efficiency: 50,
      protection: 40
    },
    craftable: true,
    stackable: false,
    maxStack: 1
  }
];

// 制作配方定义
export const CRAFTING_RECIPES: CraftingRecipe[] = [
  {
    id: 'recipe_axe',
    itemId: 'item_axe',
    name: '制作石斧',
    description: '用石头和木材制作基础斧头',
    requiredSkills: {
      skill_crafting_basic: 1
    },
    ingredients: {
      item_wood: 3,
      item_stone: 2
    },
    craftingTime: 15,
    successRate: 70
  },
  {
    id: 'recipe_pickaxe',
    itemId: 'item_pickaxe',
    name: '制作石镐',
    description: '用石头和木材制作基础镐头',
    requiredSkills: {
      skill_crafting_basic: 2
    },
    ingredients: {
      item_wood: 3,
      item_stone: 3
    },
    craftingTime: 20,
    successRate: 65
  },
  {
    id: 'recipe_fishing_rod',
    itemId: 'item_fishing_rod',
    name: '制作钓鱼竿',
    description: '用木材制作钓鱼工具',
    requiredSkills: {
      skill_crafting_basic: 1
    },
    ingredients: {
      item_wood: 4
    },
    craftingTime: 10,
    successRate: 75
  },
  {
    id: 'recipe_spear',
    itemId: 'item_spear',
    name: '制作长矛',
    description: '用木材和石头制作狩猎武器',
    requiredSkills: {
      skill_crafting_basic: 2
    },
    ingredients: {
      item_wood: 2,
      item_stone: 1
    },
    craftingTime: 12,
    successRate: 80
  },
  {
    id: 'recipe_cooked_meat',
    itemId: 'item_cooked_meat',
    name: '烹饪熟肉',
    description: '用火烹饪生肉',
    requiredSkills: {
      skill_crafting_basic: 1
    },
    ingredients: {
      item_raw_meat: 1
    },
    craftingTime: 5,
    successRate: 90
  },
  {
    id: 'recipe_herb_salad',
    itemId: 'item_herb_salad',
    name: '制作草药沙拉',
    description: '用草药制作营养沙拉',
    requiredSkills: {
      skill_medicine_basic: 1
    },
    ingredients: {
      item_herb: 2
    },
    craftingTime: 8,
    successRate: 85
  },
  {
    id: 'recipe_healing_potion',
    itemId: 'item_healing_potion',
    name: '制作治疗药水',
    description: '用草药制作治疗药水',
    requiredSkills: {
      skill_medicine_basic: 3
    },
    ingredients: {
      item_herb: 3,
      item_water: 1
    },
    craftingTime: 25,
    successRate: 60
  },
  {
    id: 'recipe_energy_potion',
    itemId: 'item_energy_potion',
    name: '制作能量药水',
    description: '用特殊草药制作能量药水',
    requiredSkills: {
      skill_medicine_basic: 2
    },
    ingredients: {
      item_herb: 2,
      item_water: 1
    },
    craftingTime: 20,
    successRate: 65
  },
  {
    id: 'recipe_campfire',
    itemId: 'item_campfire',
    name: '制作营火',
    description: '用木材和石头制作营火',
    requiredSkills: {
      skill_crafting_basic: 2,
      skill_survival_basic: 1
    },
    ingredients: {
      item_wood: 5,
      item_stone: 4
    },
    craftingTime: 30,
    successRate: 70
  },
  {
    id: 'recipe_shelter',
    itemId: 'item_shelter',
    name: '制作庇护所',
    description: '用木材和石头制作简易庇护所',
    requiredSkills: {
      skill_crafting_basic: 3,
      skill_survival_basic: 2
    },
    ingredients: {
      item_wood: 10,
      item_stone: 8
    },
    craftingTime: 60,
    successRate: 50
  }
];

// 制作结果
export interface CraftingResult {
  success: boolean;
  item?: GameItem;
  quantity: number;
  message: string;
  experienceGained: number;
  materialsUsed: Record<string, number>;
}

// 物品管理器类
export class ItemManager {
  private items: Map<string, GameItem>;

  constructor() {
    this.items = new Map();
    BASE_ITEMS.forEach(item => {
      this.items.set(item.id, item);
    });
  }

  // 获取所有物品
  getAllItems(): GameItem[] {
    return Array.from(this.items.values());
  }

  // 获取可制作的物品
  getCraftableItems(): GameItem[] {
    return Array.from(this.items.values()).filter(item => item.craftable);
  }

  // 获取特定物品
  getItem(itemId: string): GameItem | undefined {
    return this.items.get(itemId);
  }

  // 获取特定类型的物品
  getItemsByType(type: ItemType): GameItem[] {
    return Array.from(this.items.values()).filter(item => item.type === type);
  }

  // 添加自定义物品
  addItem(item: GameItem): void {
    this.items.set(item.id, item);
  }
}

// 制作管理器类
export class CraftingManager {
  private itemManager: ItemManager;
  private recipes: Map<string, CraftingRecipe>;

  constructor(itemManager: ItemManager) {
    this.itemManager = itemManager;
    this.recipes = new Map();
    CRAFTING_RECIPES.forEach(recipe => {
      this.recipes.set(recipe.id, recipe);
    });
  }

  // 获取所有配方
  getAllRecipes(): CraftingRecipe[] {
    return Array.from(this.recipes.values());
  }

  // 获取可制作的配方（基于技能）
  getAvailableRecipes(skillManager: LifeSkillManager): CraftingRecipe[] {
    return Array.from(this.recipes.values()).filter(recipe => {
      return skillManager.meetsSkillRequirement(recipe.requiredSkills);
    });
  }

  // 获取特定物品的配方
  getRecipesForItem(itemId: string): CraftingRecipe[] {
    return Array.from(this.recipes.values()).filter(recipe => recipe.itemId === itemId);
  }

  // 获取特定配方
  getRecipe(recipeId: string): CraftingRecipe | undefined {
    return this.recipes.get(recipeId);
  }

  // 检查材料是否足够
  hasEnoughMaterials(
    recipe: CraftingRecipe,
    inventory: Record<string, number>
  ): boolean {
    for (const [itemId, requiredAmount] of Object.entries(recipe.ingredients)) {
      const availableAmount = inventory[itemId] || 0;
      if (availableAmount < requiredAmount) {
        return false;
      }
    }
    return true;
  }

  // 计算制作成功率
  calculateSuccessRate(
    recipe: CraftingRecipe,
    skillManager: LifeSkillManager
  ): number {
    return LifeSkillEffectCalculator.calculateCraftingSuccessRate(
      recipe.successRate,
      skillManager
    );
  }

  // 执行制作
  craftItem(
    recipeId: string,
    skillManager: LifeSkillManager,
    inventory: Record<string, number>
  ): CraftingResult {
    const recipe = this.recipes.get(recipeId);
    if (!recipe) {
      return {
        success: false,
        quantity: 0,
        message: '配方不存在',
        experienceGained: 0,
        materialsUsed: {}
      };
    }

    // 检查技能要求
    if (!skillManager.meetsSkillRequirement(recipe.requiredSkills)) {
      return {
        success: false,
        quantity: 0,
        message: '技能等级不足',
        experienceGained: 0,
        materialsUsed: {}
      };
    }

    // 检查材料
    if (!this.hasEnoughMaterials(recipe, inventory)) {
      return {
        success: false,
        quantity: 0,
        message: '材料不足',
        experienceGained: 0,
        materialsUsed: {}
      };
    }

    // 计算成功率
    const successRate = this.calculateSuccessRate(recipe, skillManager);
    const success = Math.random() * 100 < successRate;

    // 准备结果
    const materialsUsed: Record<string, number> = {};
    let experienceGained = 0;

    // 消耗材料
    for (const [itemId, amount] of Object.entries(recipe.ingredients)) {
      materialsUsed[itemId] = amount;
    }

    // 获得经验
    Object.keys(recipe.requiredSkills).forEach(skillId => {
      skillManager.useSkill(skillId, 'craft');
      experienceGained += 15;
    });

    if (success) {
      const item = this.itemManager.getItem(recipe.itemId);
      if (item) {
        return {
          success: true,
          item,
          quantity: 1,
          message: `制作成功！获得 ${item.name}`,
          experienceGained,
          materialsUsed
        };
      }
    }

    return {
      success: false,
      quantity: 0,
      message: '制作失败，材料已消耗',
      experienceGained,
      materialsUsed
    };
  }

  // 估算制作时间
  estimateCraftingTime(
    recipe: CraftingRecipe,
    skillManager: LifeSkillManager
  ): number {
    const speedBonus = skillManager.calculateTotalEffect(SkillEffectType.EFFICIENCY_BONUS);
    const timeMultiplier = 1 - (speedBonus / 100);
    return Math.max(1, Math.round(recipe.craftingTime * timeMultiplier));
  }

  // 获取配方难度
  getRecipeDifficulty(recipe: CraftingRecipe): number {
    let difficulty = 1;
    
    // 根据材料数量
    const ingredientCount = Object.keys(recipe.ingredients).length;
    difficulty += ingredientCount * 0.5;
    
    // 根据技能要求
    const skillLevels = Object.values(recipe.requiredSkills);
    const maxSkillLevel = Math.max(...skillLevels, 0);
    difficulty += maxSkillLevel;
    
    // 根据制作时间
    difficulty += recipe.craftingTime / 20;
    
    return Math.min(10, Math.round(difficulty));
  }

  // 添加自定义配方
  addRecipe(recipe: CraftingRecipe): void {
    this.recipes.set(recipe.id, recipe);
  }
}

// 物品工具函数
export function getItemDisplayName(itemId: string): string {
  const item = BASE_ITEMS.find(i => i.id === itemId);
  return item?.name || '未知物品';
}

export function getItemDescription(itemId: string): string {
  const item = BASE_ITEMS.find(i => i.id === itemId);
  return item?.description || '无描述';
}

export function getItemValue(itemId: string): number {
  const item = BASE_ITEMS.find(i => i.id === itemId);
  return item?.value || 0;
}

export function getItemsByType(type: ItemType): GameItem[] {
  return BASE_ITEMS.filter(item => item.type === type);
}

export function getCraftableItems(): GameItem[] {
  return BASE_ITEMS.filter(item => item.craftable);
}
