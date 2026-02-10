// 地图系统核心逻辑

// 城市区域类型
export enum CityZoneType {
  RESIDENTIAL = 'residential',    // 住宅区
  COMMERCIAL = 'commercial',      // 商业区
  INDUSTRIAL = 'industrial',      // 工业区
  ENTERTAINMENT = 'entertainment', // 娱乐区
  EDUCATIONAL = 'educational',    // 教育区
  FINANCIAL = 'financial',        // 金融区
  TECHNOLOGY = 'technology',      // 科技区
  HEALTHCARE = 'healthcare',      // 医疗区
  PARK = 'park',                  // 公园
  TRANSPORTATION = 'transportation' // 交通枢纽
}

// 城市资源类型
export enum CityResourceType {
  JOB = 'job',             // 工作机会
  EDUCATION = 'education', // 教育资源
  ENTERTAINMENT = 'entertainment', // 娱乐资源
  HEALTHCARE = 'healthcare', // 医疗资源
  HOUSING = 'housing',     // 住房资源
  FOOD = 'food',           // 食物资源
  SHOPPING = 'shopping',   // 购物资源
  TRANSPORT = 'transport', // 交通资源
  TECHNOLOGY = 'technology', // 科技资源
  FINANCE = 'finance'      // 金融资源
}

// 城市区域
export interface CityRegion {
  id: string;
  name: string;
  zoneType: CityZoneType;
  x: number;
  y: number;
  width: number;
  height: number;
  resources: CityResourceType[];
  populationDensity: number; // 1-5
  buildingLevel: number; // 1-5 (建筑等级)
  facilities: string[]; // 区域设施
  averageIncome: number; // 平均收入
  rentCost: number; // 租金成本
  description: string;
  discovered: boolean;
}

// 物品类型
export enum ItemType {
  TOOL = 'tool',         // 工具
  WEAPON = 'weapon',     // 武器
  FOOD = 'food',         // 食物
  MEDICINE = 'medicine', // 药物
  MATERIAL = 'material', // 材料
  SPECIAL = 'special'    // 特殊物品
}

// 物品定义
export interface GameItem {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  value: number;
  durability?: number;  // 耐久度
  effects?: Record<string, number>; // 效果
  craftable: boolean;
  stackable: boolean;
  maxStack: number;
}

// 技能类型
export enum SkillType {
  CRAFTING = 'crafting',   // 制作
  GATHERING = 'gathering', // 采集
  HUNTING = 'hunting',     // 狩猎
  FISHING = 'fishing',     // 钓鱼
  MEDICINE = 'medicine',   // 医疗
  ENGINEERING = 'engineering', // 工程
  SURVIVAL = 'survival',   // 生存
  TRADING = 'trading'      // 交易
}

// 技能定义
export interface GameSkill {
  id: string;
  name: string;
  type: SkillType;
  description: string;
  level: number;
  maxLevel: number;
  experience: number;
  effects: Record<string, number>;
}

// 制作配方
export interface CraftingRecipe {
  id: string;
  itemId: string;
  name: string;
  description: string;
  requiredSkills: Record<string, number>; // 技能要求
  ingredients: Record<string, number>; // 材料要求
  craftingTime: number; // 制作时间（分钟）
  successRate: number; // 成功率（0-100）
}

// 地图生成参数
interface MapGenerationParams {
  width: number;
  height: number;
  regionCount: number;
  seed?: number;
}

// 城市地图类
export class CityMap {
  readonly width: number;
  readonly height: number;
  readonly regions: CityRegion[];
  readonly seed: number;
  readonly cityName: string;

  constructor(width: number, height: number, seed: number, cityName: string) {
    this.width = width;
    this.height = height;
    this.seed = seed;
    this.cityName = cityName;
    this.regions = this.generateCityRegions();
  }

  // 生成城市区域
  private generateCityRegions(): CityRegion[] {
    const regions: CityRegion[] = [];
    const rng = this.createRng(this.seed);

    // 区域类型分布权重
    const zoneWeights = [
      { type: CityZoneType.RESIDENTIAL, weight: 30 },
      { type: CityZoneType.COMMERCIAL, weight: 20 },
      { type: CityZoneType.INDUSTRIAL, weight: 15 },
      { type: CityZoneType.ENTERTAINMENT, weight: 10 },
      { type: CityZoneType.EDUCATIONAL, weight: 8 },
      { type: CityZoneType.FINANCIAL, weight: 7 },
      { type: CityZoneType.TECHNOLOGY, weight: 5 },
      { type: CityZoneType.HEALTHCARE, weight: 3 },
      { type: CityZoneType.PARK, weight: 10 },
      { type: CityZoneType.TRANSPORTATION, weight: 5 }
    ];

    // 区域资源分布
    const resourceDistribution: Record<CityZoneType, CityResourceType[]> = {
      [CityZoneType.RESIDENTIAL]: [CityResourceType.HOUSING, CityResourceType.FOOD, CityResourceType.ENTERTAINMENT],
      [CityZoneType.COMMERCIAL]: [CityResourceType.SHOPPING, CityResourceType.JOB, CityResourceType.ENTERTAINMENT],
      [CityZoneType.INDUSTRIAL]: [CityResourceType.JOB, CityResourceType.TRANSPORT],
      [CityZoneType.ENTERTAINMENT]: [CityResourceType.ENTERTAINMENT, CityResourceType.FOOD, CityResourceType.SHOPPING],
      [CityZoneType.EDUCATIONAL]: [CityResourceType.EDUCATION, CityResourceType.JOB],
      [CityZoneType.FINANCIAL]: [CityResourceType.FINANCE, CityResourceType.JOB],
      [CityZoneType.TECHNOLOGY]: [CityResourceType.TECHNOLOGY, CityResourceType.JOB],
      [CityZoneType.HEALTHCARE]: [CityResourceType.HEALTHCARE, CityResourceType.JOB],
      [CityZoneType.PARK]: [CityResourceType.ENTERTAINMENT],
      [CityZoneType.TRANSPORTATION]: [CityResourceType.TRANSPORT]
    };

    // 区域设施
    const zoneFacilities: Record<CityZoneType, string[]> = {
      [CityZoneType.RESIDENTIAL]: ['公寓楼', '别墅', '超市', '餐厅', '健身房'],
      [CityZoneType.COMMERCIAL]: ['购物中心', '办公楼', '餐厅', '咖啡店', '银行'],
      [CityZoneType.INDUSTRIAL]: ['工厂', '仓库', '物流中心', '加油站'],
      [CityZoneType.ENTERTAINMENT]: ['电影院', '剧院', '游戏厅', '餐厅', '酒吧'],
      [CityZoneType.EDUCATIONAL]: ['学校', '大学', '图书馆', '培训机构'],
      [CityZoneType.FINANCIAL]: ['银行', '证券公司', '保险公司', '投资公司'],
      [CityZoneType.TECHNOLOGY]: ['科技园区', '研发中心', '创业孵化器'],
      [CityZoneType.HEALTHCARE]: ['医院', '诊所', '药店', '健身中心'],
      [CityZoneType.PARK]: ['公园', '运动场', '湖泊', '步道'],
      [CityZoneType.TRANSPORTATION]: ['地铁站', '公交站', '火车站', '机场']
    };

    // 区域描述
    const zoneDescriptions: Record<CityZoneType, string[]> = {
      [CityZoneType.RESIDENTIAL]: [
        '安静的住宅区，适合居住',
        '繁华的 residential area，生活便利',
        '高档住宅区，环境优美'
      ],
      [CityZoneType.COMMERCIAL]: [
        '繁忙的商业区，购物便利',
        '商业中心，办公楼林立',
        '商业街，各种店铺应有尽有'
      ],
      [CityZoneType.INDUSTRIAL]: [
        '工业区，就业机会多',
        '物流中心，交通便利',
        '工厂区，基础设施完善'
      ],
      [CityZoneType.ENTERTAINMENT]: [
        '娱乐区，夜生活丰富',
        '休闲中心，适合放松',
        '文化区，有各种娱乐设施'
      ],
      [CityZoneType.EDUCATIONAL]: [
        '教育区，学校众多',
        '学术中心，学习氛围浓厚',
        '培训机构集中地'
      ],
      [CityZoneType.FINANCIAL]: [
        '金融区，银行大厦林立',
        '商业中心，投资机会多',
        '金融街，经济活动活跃'
      ],
      [CityZoneType.TECHNOLOGY]: [
        '科技园区，创新企业集中',
        '研发中心，高科技企业聚集',
        '创业孵化基地，充满活力'
      ],
      [CityZoneType.HEALTHCARE]: [
        '医疗区，医院众多',
        '健康中心，医疗设施完善',
        '养生区，适合疗养'
      ],
      [CityZoneType.PARK]: [
        '城市公园，环境优美',
        '休闲绿地，适合运动',
        '自然保护区，生态环境好'
      ],
      [CityZoneType.TRANSPORTATION]: [
        '交通枢纽，出行便利',
        '地铁站周边，交通网络发达',
        '交通中心，连接城市各区域'
      ]
    };

    // 生成20个区域
    for (let i = 0; i < 20; i++) {
      // 随机选择区域类型
      const zoneType = this.weightedRandom(zoneWeights, rng);
      
      // 生成随机位置和大小
      const x = Math.floor(rng() * (this.width - 80));
      const y = Math.floor(rng() * (this.height - 80));
      const width = Math.floor(rng() * 40) + 40;
      const height = Math.floor(rng() * 40) + 40;
      
      // 生成区域名称
      const names = this.getZoneNames(zoneType);
      const name = names[Math.floor(rng() * names.length)];
      
      // 获取描述
      const descriptions = zoneDescriptions[zoneType];
      const description = descriptions[Math.floor(rng() * descriptions.length)];
      
      // 生成人口密度和建筑等级
      const populationDensity = Math.floor(rng() * 5) + 1;
      const buildingLevel = Math.floor(rng() * 5) + 1;
      
      // 生成设施
      const allFacilities = zoneFacilities[zoneType];
      const facilityCount = Math.floor(rng() * 3) + 1;
      const facilities: string[] = [];
      for (let j = 0; j < facilityCount; j++) {
        const facility = allFacilities[Math.floor(rng() * allFacilities.length)];
        if (!facilities.includes(facility)) {
          facilities.push(facility);
        }
      }
      
      // 计算平均收入和租金成本
      const averageIncome = this.calculateAverageIncome(zoneType, buildingLevel, rng);
      const rentCost = this.calculateRentCost(zoneType, buildingLevel, populationDensity);
      
      // 创建区域
      const region: CityRegion = {
        id: `region_${i}`,
        name,
        zoneType,
        x,
        y,
        width,
        height,
        resources: resourceDistribution[zoneType],
        populationDensity,
        buildingLevel,
        facilities,
        averageIncome,
        rentCost,
        description,
        discovered: false
      };
      
      regions.push(region);
    }

    return regions;
  }

  // 加权随机选择
  private weightedRandom<T>(items: Array<{ type: T; weight: number }>, rng: () => number): T {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = rng() * totalWeight;
    
    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        return item.type;
      }
    }
    
    return items[0].type;
  }

  // 获取区域名称列表
  private getZoneNames(zoneType: CityZoneType): string[] {
    const nameMap: Record<CityZoneType, string[]> = {
      [CityZoneType.RESIDENTIAL]: [
        '和平小区', '幸福家园', '阳光社区', '绿地小区', '花园别墅'
      ],
      [CityZoneType.COMMERCIAL]: [
        '商业中心', '购物广场', '商业街', '金融街', '商务中心'
      ],
      [CityZoneType.INDUSTRIAL]: [
        '工业园区', '物流中心', '工厂区', '产业园区', '制造基地'
      ],
      [CityZoneType.ENTERTAINMENT]: [
        '娱乐中心', '文化广场', '休闲区', '商业街', '夜生活区'
      ],
      [CityZoneType.EDUCATIONAL]: [
        '教育园区', '大学城', '学习中心', '培训基地', '学术区'
      ],
      [CityZoneType.FINANCIAL]: [
        '金融中心', '银行街', '投资区', '经济中心', '商业金融区'
      ],
      [CityZoneType.TECHNOLOGY]: [
        '科技园区', '创新中心', '研发基地', '科技城', '数字产业区'
      ],
      [CityZoneType.HEALTHCARE]: [
        '医疗中心', '健康园区', '养生区', '医疗城', '康复中心'
      ],
      [CityZoneType.PARK]: [
        '城市公园', '中央公园', '绿地公园', '生态公园', '休闲公园'
      ],
      [CityZoneType.TRANSPORTATION]: [
        '交通枢纽', '地铁站', '公交中心', '火车站', '机场'
      ]
    };
    
    return nameMap[zoneType] || ['未知区域'];
  }

  // 计算平均收入
  private calculateAverageIncome(zoneType: CityZoneType, buildingLevel: number, rng: () => number): number {
    const baseIncomes: Record<CityZoneType, number> = {
      [CityZoneType.RESIDENTIAL]: 5000,
      [CityZoneType.COMMERCIAL]: 8000,
      [CityZoneType.INDUSTRIAL]: 6000,
      [CityZoneType.ENTERTAINMENT]: 7000,
      [CityZoneType.EDUCATIONAL]: 9000,
      [CityZoneType.FINANCIAL]: 15000,
      [CityZoneType.TECHNOLOGY]: 12000,
      [CityZoneType.HEALTHCARE]: 10000,
      [CityZoneType.PARK]: 4000,
      [CityZoneType.TRANSPORTATION]: 5000
    };
    
    const baseIncome = baseIncomes[zoneType];
    const levelMultiplier = 1 + (buildingLevel - 1) * 0.3;
    const randomFactor = 0.8 + rng() * 0.4; // 0.8-1.2
    
    return Math.floor(baseIncome * levelMultiplier * randomFactor);
  }

  // 计算租金成本
  private calculateRentCost(zoneType: CityZoneType, buildingLevel: number, populationDensity: number): number {
    const baseRents: Record<CityZoneType, number> = {
      [CityZoneType.RESIDENTIAL]: 1500,
      [CityZoneType.COMMERCIAL]: 3000,
      [CityZoneType.INDUSTRIAL]: 2000,
      [CityZoneType.ENTERTAINMENT]: 2500,
      [CityZoneType.EDUCATIONAL]: 1800,
      [CityZoneType.FINANCIAL]: 4000,
      [CityZoneType.TECHNOLOGY]: 3500,
      [CityZoneType.HEALTHCARE]: 2200,
      [CityZoneType.PARK]: 1000,
      [CityZoneType.TRANSPORTATION]: 1200
    };
    
    const baseRent = baseRents[zoneType];
    const levelMultiplier = 1 + (buildingLevel - 1) * 0.4;
    const densityMultiplier = 1 + (populationDensity - 1) * 0.2;
    
    return Math.floor(baseRent * levelMultiplier * densityMultiplier);
  }

  // 获取区域信息
  getRegionById(regionId: string): CityRegion | undefined {
    return this.regions.find(region => region.id === regionId);
  }

  // 获取指定位置的区域
  getRegionAt(x: number, y: number): CityRegion | undefined {
    return this.regions.find(region => 
      x >= region.x && x < region.x + region.width &&
      y >= region.y && y < region.y + region.height
    );
  }

  // 发现区域
  discoverRegion(regionId: string): void {
    const region = this.getRegionById(regionId);
    if (region) {
      region.discovered = true;
    }
  }

  // 获取所有已发现区域
  getDiscoveredRegions(): CityRegion[] {
    return this.regions.filter(region => region.discovered);
  }

  // 获取所有未发现区域
  getUndiscoveredRegions(): CityRegion[] {
    return this.regions.filter(region => !region.discovered);
  }

  // 获取特定类型的区域
  getRegionsByZoneType(zoneType: CityZoneType): CityRegion[] {
    return this.regions.filter(region => region.zoneType === zoneType);
  }

  // 获取包含特定资源的区域
  getRegionsByResource(resource: CityResourceType): CityRegion[] {
    return this.regions.filter(region => region.resources.includes(resource));
  }

  // 计算两个区域之间的距离
  calculateDistance(region1: CityRegion, region2: CityRegion): number {
    const dx = (region1.x + region1.width / 2) - (region2.x + region2.width / 2);
    const dy = (region1.y + region1.height / 2) - (region2.y + region2.height / 2);
    return Math.sqrt(dx * dx + dy * dy);
  }

  // 获取区域的工作机会
  getJobOpportunities(region: CityRegion): JobOpportunity[] {
    if (!region.resources.includes(CityResourceType.JOB)) {
      return [];
    }

    const jobs: JobOpportunity[] = [];
    const rng = this.createRng(this.hashString(`${this.seed}_${region.id}`));

    // 根据区域类型生成工作机会
    const jobTitles: Record<CityZoneType, string[]> = {
      [CityZoneType.COMMERCIAL]: ['销售员', '店长', '客服', '经理', '收银员'],
      [CityZoneType.INDUSTRIAL]: ['工人', '工程师', '技术员', '主管', '质检员'],
      [CityZoneType.ENTERTAINMENT]: ['服务员', '演员', '主持人', '策划', '保安'],
      [CityZoneType.EDUCATIONAL]: ['教师', '讲师', '辅导员', '行政', '图书管理员'],
      [CityZoneType.FINANCIAL]: ['银行职员', '理财顾问', '会计', '分析师', '投资顾问'],
      [CityZoneType.TECHNOLOGY]: ['程序员', '设计师', '产品经理', '测试工程师', '运维'],
      [CityZoneType.HEALTHCARE]: ['医生', '护士', '药剂师', '营养师', '康复师'],
      [CityZoneType.RESIDENTIAL]: ['物业', '保安', '保洁', '维修', '社区工作者'],
      [CityZoneType.PARK]: ['园丁', '保安', '管理员', '导游', '清洁工'],
      [CityZoneType.TRANSPORTATION]: ['司机', '售票员', '调度员', '安检', '管理员']
    };

    const baseSalaries: Record<CityZoneType, number> = {
      [CityZoneType.COMMERCIAL]: 4000,
      [CityZoneType.INDUSTRIAL]: 5000,
      [CityZoneType.ENTERTAINMENT]: 3500,
      [CityZoneType.EDUCATIONAL]: 6000,
      [CityZoneType.FINANCIAL]: 10000,
      [CityZoneType.TECHNOLOGY]: 8000,
      [CityZoneType.HEALTHCARE]: 7000,
      [CityZoneType.RESIDENTIAL]: 3000,
      [CityZoneType.PARK]: 2500,
      [CityZoneType.TRANSPORTATION]: 3500
    };

    const titles = jobTitles[region.zoneType] || ['普通职员'];
    const baseSalary = baseSalaries[region.zoneType] || 3000;

    // 生成2-4个工作机会
    const jobCount = Math.floor(rng() * 3) + 2;
    for (let i = 0; i < jobCount; i++) {
      const title = titles[Math.floor(rng() * titles.length)];
      const salary = Math.floor(baseSalary * (0.8 + rng() * 0.4));
      const experienceRequired = Math.floor(rng() * 5);
      const skillRequired = this.getRequiredSkill(region.zoneType, rng);

      jobs.push({
        id: `job_${region.id}_${i}`,
        title,
        salary,
        experienceRequired,
        skillRequired,
        location: region.id
      });
    }

    return jobs;
  }

  // 获取工作所需技能
  private getRequiredSkill(zoneType: CityZoneType, rng: () => number): string {
    const skills: Record<CityZoneType, string[]> = {
      [CityZoneType.COMMERCIAL]: ['销售', '沟通', '管理', '客户服务'],
      [CityZoneType.INDUSTRIAL]: ['技术', '机械', '工程', '生产管理'],
      [CityZoneType.ENTERTAINMENT]: ['表演', '服务', '创意', '组织'],
      [CityZoneType.EDUCATIONAL]: ['教育', '沟通', '写作', '研究'],
      [CityZoneType.FINANCIAL]: ['金融', '数学', '分析', '销售'],
      [CityZoneType.TECHNOLOGY]: ['编程', '设计', '问题解决', '创新'],
      [CityZoneType.HEALTHCARE]: ['医疗', '护理', '沟通', '专业知识'],
      [CityZoneType.RESIDENTIAL]: ['服务', '维修', '沟通', '管理'],
      [CityZoneType.PARK]: ['园艺', '服务', '管理', '环境知识'],
      [CityZoneType.TRANSPORTATION]: ['驾驶', '服务', '安全', '调度']
    };

    const zoneSkills = skills[zoneType] || ['通用技能'];
    return zoneSkills[Math.floor(rng() * zoneSkills.length)];
  }

  // 简单的伪随机数生成器
  private createRng(seed: number): () => number {
    let state = seed;
    return () => {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
  }

  // 字符串哈希
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }
}

// 工作机会接口
export interface JobOpportunity {
  id: string;
  title: string;
  salary: number;
  experienceRequired: number; // 工作经验要求（年）
  skillRequired: string; // 所需技能
  location: string; // 工作地点（区域ID）
}

// 城市列表
export const AVAILABLE_CITIES = [
  { name: '北京', description: '中国首都，政治文化中心，机会众多但生活成本高' },
  { name: '上海', description: '国际大都市，经济金融中心，商业机会丰富' },
  { name: '广州', description: '南方商业中心，制造业发达，生活氛围浓厚' },
  { name: '深圳', description: '科技创新城市，年轻活力，创业环境好' },
  { name: '杭州', description: '电子商务之都，互联网产业发达，环境优美' },
  { name: '成都', description: '休闲生活城市，美食众多，生活节奏慢' },
  { name: '武汉', description: '中部交通枢纽，教育资源丰富，发展潜力大' },
  { name: '西安', description: '历史文化名城，旅游业发达，生活成本适中' }
];

// 生成城市地图
export function generateCityMap(cityName: string): CityMap {
  const seed = cityName.charCodeAt(0) * 1000 + cityName.length;
  return new CityMap(1000, 1000, seed, cityName);
}

// 获取默认城市地图
export function getDefaultCityMap(): CityMap {
  return generateCityMap('北京');
}

// 城市区域移动成本
export const ZONE_MOVEMENT_COST: Record<CityZoneType, number> = {
  [CityZoneType.RESIDENTIAL]: 1,
  [CityZoneType.COMMERCIAL]: 1.2,
  [CityZoneType.INDUSTRIAL]: 1.5,
  [CityZoneType.ENTERTAINMENT]: 1.1,
  [CityZoneType.EDUCATIONAL]: 1.2,
  [CityZoneType.FINANCIAL]: 1.3,
  [CityZoneType.TECHNOLOGY]: 1.2,
  [CityZoneType.HEALTHCARE]: 1.2,
  [CityZoneType.PARK]: 0.8,
  [CityZoneType.TRANSPORTATION]: 0.5
};

// 城市资源价值
export const CITY_RESOURCE_VALUES: Record<CityResourceType, number> = {
  [CityResourceType.JOB]: 10,
  [CityResourceType.EDUCATION]: 8,
  [CityResourceType.ENTERTAINMENT]: 5,
  [CityResourceType.HEALTHCARE]: 7,
  [CityResourceType.HOUSING]: 12,
  [CityResourceType.FOOD]: 3,
  [CityResourceType.SHOPPING]: 4,
  [CityResourceType.TRANSPORT]: 6,
  [CityResourceType.TECHNOLOGY]: 9,
  [CityResourceType.FINANCE]: 11
};

// 生活成本定义
export const LIVING_COSTS = {
  FOOD: 1500,      // 每月餐饮费用
  TRANSPORT: 500,  // 每月交通费用
  ENTERTAINMENT: 800, // 每月娱乐费用
  HEALTHCARE: 300, // 每月医疗费用
  UTILITIES: 400,  // 每月水电杂费
  INSURANCE: 600   // 每月保险费用
};

// 创业成本和收益估算
export const BUSINESS_OPPORTUNITIES = [
  {
    id: 'business_1',
    name: '小型便利店',
    initialCost: 50000,
    monthlyRevenue: 15000,
    monthlyExpense: 8000,
    requiredSkills: ['销售', '管理'],
    riskLevel: 2 // 1-5
  },
  {
    id: 'business_2',
    name: '咖啡店',
    initialCost: 80000,
    monthlyRevenue: 20000,
    monthlyExpense: 12000,
    requiredSkills: ['服务', '管理', '创意'],
    riskLevel: 3
  },
  {
    id: 'business_3',
    name: '科技初创公司',
    initialCost: 200000,
    monthlyRevenue: 50000,
    monthlyExpense: 30000,
    requiredSkills: ['编程', '创新', '管理'],
    riskLevel: 5
  },
  {
    id: 'business_4',
    name: '餐厅',
    initialCost: 150000,
    monthlyRevenue: 30000,
    monthlyExpense: 20000,
    requiredSkills: ['服务', '管理', '创意'],
    riskLevel: 4
  },
  {
    id: 'business_5',
    name: '在线商店',
    initialCost: 30000,
    monthlyRevenue: 12000,
    monthlyExpense: 5000,
    requiredSkills: ['销售', '营销', '技术'],
    riskLevel: 2
  }
];

// 投资机会
export const INVESTMENT_OPPORTUNITIES = [
  {
    id: 'investment_1',
    name: '股票投资',
    minimumInvestment: 10000,
    expectedReturn: 0.15, // 年化收益率
    riskLevel: 4
  },
  {
    id: 'investment_2',
    name: '房地产投资',
    minimumInvestment: 500000,
    expectedReturn: 0.08,
    riskLevel: 3
  },
  {
    id: 'investment_3',
    name: '基金投资',
    minimumInvestment: 5000,
    expectedReturn: 0.10,
    riskLevel: 2
  },
  {
    id: 'investment_4',
    name: '加密货币',
    minimumInvestment: 1000,
    expectedReturn: 0.30,
    riskLevel: 5
  }
];
