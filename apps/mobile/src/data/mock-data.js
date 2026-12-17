(function (root) {
  "use strict";

  const NS = root.PhoneAI || (root.PhoneAI = {});

  // 所有后端结构均为比赛原型 Mock；以下字段名、枚举和结构均待接口确认。
  const PENDING_LABEL = "待接口确认";
  const PRIVACY_VERSION = "mock-privacy-2026-12"; // 待接口确认：真实条约版本号
  const DEMO_USER_ID = "user_mock_demo"; // 待接口确认：真实用户 ID 生成规则

  const directions = [
    {
      id: "zh-to-en",
      localLanguage: "中文",
      peerLanguage: "英语",
      label: "我说中文 · 对方说英语",
      caption: "对方听到英语 AI 译文，我听中文 AI 译文",
    },
    {
      id: "en-to-zh",
      localLanguage: "英语",
      peerLanguage: "中文",
      label: "我说英语 · 对方说中文",
      caption: "对方听到中文 AI 译文，我听英语 AI 译文",
    },
  ];

  const contacts = [
    {
      id: "contact_insurance_mock", // 待接口确认：联系人 ID
      displayName: "Harbor Drive Insurance",
      role: "车险顾问",
      initials: "HD",
      language: "en",
      eligible: true,
      presence: "online", // 待接口确认：在线/可呼叫状态枚举
      note: "虚构演示联系人",
    },
    {
      id: "contact_visa_mock",
      displayName: "Visa Verification Desk",
      role: "签证电调专员",
      initials: "VD",
      language: "en",
      eligible: true,
      presence: "online",
      note: "虚构演示联系人",
    },
    {
      id: "contact_shopping_mock",
      displayName: "Harbor Retail Support",
      role: "商家客服",
      initials: "HR",
      language: "en",
      eligible: true,
      presence: "online",
      note: "虚构演示联系人",
    },
    {
      id: "contact_study_mock",
      displayName: "Northbridge School Office",
      role: "学校办公室",
      initials: "NS",
      language: "en",
      eligible: true,
      presence: "online",
      note: "虚构演示联系人",
    },
    {
      id: "contact_gate_pending_mock",
      displayName: "未完成门禁的联系人",
      role: "演示阻断",
      initials: "!",
      language: "en",
      eligible: false,
      presence: "unavailable",
      note: "未注册或未同意隐私条约，不能建立翻译通话",
    },
  ];

  const genericMockTurns = [
    {
      id: "generic-turn-1",
      speaker: "我",
      role: "local",
      language: "中文",
      languageCode: "zh",
      text: "你好，请确认一下我们刚才说的日期和金额。",
    },
    {
      id: "generic-turn-2",
      speaker: "对方",
      role: "peer",
      language: "English",
      languageCode: "en",
      text: "Sure. Could you repeat the date and the amount?",
    },
    {
      id: "generic-turn-3",
      speaker: "我",
      role: "local",
      language: "中文",
      languageCode: "zh",
      text: "日期是 12 月 28 日，金额是 500 美元。",
    },
  ];

  const insuranceMockTurns = [
    {
      id: "insurance-turn-1",
      speaker: "我",
      role: "local",
      language: "中文",
      languageCode: "zh",
      text: "你好，我想为一次境外自驾购买车险。车辆是 2024 款 Toyota RAV4，预计从 12 月 28 日开到 1 月 8 日。",
    },
    {
      id: "insurance-turn-2",
      speaker: "Harbor Drive Insurance",
      role: "peer",
      language: "English",
      languageCode: "en",
      text: "Sure. Do you need third-party liability, collision damage waiver, and roadside assistance?",
    },
    {
      id: "insurance-turn-3",
      speaker: "我",
      role: "local",
      language: "中文",
      languageCode: "zh",
      text: "请确认保额、保费和免赔额，我希望免赔额不超过 500 美元。",
    },
    {
      id: "insurance-turn-4",
      speaker: "Harbor Drive Insurance",
      role: "peer",
      language: "English",
      languageCode: "en",
      text: "The plan includes third-party liability and roadside assistance. The deductible is 500 dollars, and the policy period runs from December 28 to January 8.",
    },
    {
      id: "insurance-turn-5",
      speaker: "我",
      role: "local",
      language: "中文",
      languageCode: "zh",
      text: "除外责任有哪些？酒驾和未授权驾驶人是否不保？",
    },
    {
      id: "insurance-turn-6",
      speaker: "Harbor Drive Insurance",
      role: "peer",
      language: "English",
      languageCode: "en",
      text: "Driving under the influence and unauthorized drivers are excluded. Off-road use may also be excluded.",
    },
    {
      id: "insurance-turn-7",
      speaker: "Harbor Drive Insurance",
      role: "peer",
      language: "English",
      languageCode: "en",
      unavailable: true,
      text: "该轮语音无法识别，内容不可用。",
    },
  ];

  const visaMockTurns = [
    {
      id: "visa-turn-1",
      speaker: "Visa Verification Desk",
      role: "peer",
      language: "English",
      languageCode: "en",
      text: "Could you confirm the purpose of your trip and your planned return date?",
    },
    {
      id: "visa-turn-2",
      speaker: "我",
      role: "local",
      language: "中文",
      languageCode: "zh",
      text: "我的出行目的是旅游，计划在 1 月 8 日返回。",
    },
    {
      id: "visa-turn-3",
      speaker: "Visa Verification Desk",
      role: "peer",
      language: "English",
      languageCode: "en",
      text: "Thank you. Please confirm the hotel address in your application.",
    },
  ];

  const mockTurnsByScenario = {
    "travel-insurance": insuranceMockTurns,
    "travel-visa": visaMockTurns,
    generic: genericMockTurns,
  };

  const modules = [
    {
      id: "shopping",
      name: "购物",
      glyph: "购",
      tone: "shopping",
      tagline: "问价、尺码、退换与支付",
      scenarios: [
        {
          id: "shopping-price",
          name: "问价与尺码",
          summary: "确认商品价格、库存、尺码和使用说明。",
          available: true,
          badge: "中英路径",
          contactIds: ["contact_shopping_mock"],
          preset: {
            directionId: "zh-to-en",
            terms: [
              { id: "shop-price-term-1", zh: "价格", en: "Price", preferred: "total price including tax" },
              { id: "shop-price-term-2", zh: "尺码", en: "Size", preferred: "available size" },
              { id: "shop-price-term-3", zh: "库存", en: "Stock", preferred: "in stock" },
            ],
            keyInfo: [
              { id: "shop-price-info-1", label: "商品名称", value: "Demo Jacket" },
              { id: "shop-price-info-2", label: "期望尺码", value: "M" },
            ],
            criticalCategories: ["价格", "数量", "尺码"],
            quickExpressions: ["是否含税？", "请确认是否有库存。", "可以退换吗？"],
          },
        },
        {
          id: "shopping-return",
          name: "退换与配送",
          summary: "沟通退换货、配送时效和退款方式。",
          available: true,
          badge: "中英路径",
          contactIds: ["contact_shopping_mock"],
          preset: {
            directionId: "zh-to-en",
            terms: [
              { id: "shop-return-term-1", zh: "退换货", en: "Return or exchange", preferred: "return and refund" },
              { id: "shop-return-term-2", zh: "配送", en: "Delivery", preferred: "delivery time" },
              { id: "shop-return-term-3", zh: "退款", en: "Refund", preferred: "original payment method" },
            ],
            keyInfo: [
              { id: "shop-return-info-1", label: "订单号", value: "DEMO-ORDER-2031" },
              { id: "shop-return-info-2", label: "期望处理", value: "退货并退款" },
            ],
            criticalCategories: ["订单号", "金额", "日期"],
            quickExpressions: ["退款多久到账？", "退货运费由谁承担？", "可以换货吗？"],
          },
        },
      ],
    },
    {
      id: "travel",
      name: "旅游",
      glyph: "旅",
      tone: "travel",
      tagline: "签证电调、国外自驾车险与当地服务",
      scenarios: [
        {
          id: "travel-visa",
          name: "签证电调",
          summary: "与英语调查人员确认行程、住宿、邀请方和回国计划。",
          available: true,
          badge: "第一版中英路径",
          contactIds: ["contact_visa_mock"],
          note: "粤语电调保留为后续规划，第一版明确不可用。",
          preset: {
            directionId: "zh-to-en",
            terms: [
              { id: "visa-term-1", zh: "行程目的", en: "Purpose of travel", preferred: "tourism" },
              { id: "visa-term-2", zh: "邀请方", en: "Inviting party", preferred: "inviting organization" },
              { id: "visa-term-3", zh: "住宿地址", en: "Accommodation address", preferred: "hotel address" },
              { id: "visa-term-4", zh: "航班信息", en: "Flight itinerary", preferred: "round-trip itinerary" },
              { id: "visa-term-5", zh: "财力证明", en: "Proof of funds", preferred: "bank statement" },
              { id: "visa-term-6", zh: "回国计划", en: "Return plan", preferred: "planned return date" },
            ],
            keyInfo: [
              { id: "visa-info-1", label: "出行目的", value: "旅游" },
              { id: "visa-info-2", label: "计划返回日期", value: "2027-01-08" },
              { id: "visa-info-3", label: "入住酒店", value: "Demo Harbor Hotel" },
              { id: "visa-info-4", label: "邀请方", value: "无" },
            ],
            criticalCategories: ["姓名", "日期", "地址", "航班号", "邀请方"],
            quickExpressions: [
              "请再重复一次问题。",
              "我的行程目的是旅游。",
              "酒店地址和航班信息已写入申请表。",
            ],
            planningNote:
              "规划保留：外语或粤语电调能力。第一版仅开放中文与英语路径，粤语暂不可用。",
          },
        },
        {
          id: "travel-insurance",
          name: "国外自驾游车险",
          summary: "向英语车险顾问核对车型、保额、保费、免赔额、日期和除外责任。",
          available: true,
          featured: true,
          badge: "主演示 · 第一版中英路径",
          contactIds: ["contact_insurance_mock"],
          preset: {
            directionId: "zh-to-en",
            terms: [
              {
                id: "car-ins-term-1",
                zh: "地名",
                en: "Place names",
                preferred: "Santa Monica, California",
              },
              {
                id: "car-ins-term-2",
                zh: "车型",
                en: "Vehicle model",
                preferred: "2024 Toyota RAV4",
              },
              {
                id: "car-ins-term-3",
                zh: "保障范围",
                en: "Coverage",
                preferred: "third-party liability and collision damage waiver",
              },
              {
                id: "car-ins-term-4",
                zh: "保费",
                en: "Premium",
                preferred: "total premium",
              },
              {
                id: "car-ins-term-5",
                zh: "免赔额",
                en: "Deductible",
                preferred: "excess or deductible",
              },
              {
                id: "car-ins-term-6",
                zh: "保单期限",
                en: "Policy period",
                preferred: "December 28 to January 8",
              },
              {
                id: "car-ins-term-7",
                zh: "道路救援",
                en: "Roadside assistance",
                preferred: "24-hour roadside assistance",
              },
              {
                id: "car-ins-term-8",
                zh: "除外责任",
                en: "Exclusions",
                preferred: "driving under the influence and unauthorized drivers",
              },
            ],
            keyInfo: [
              { id: "car-ins-info-1", label: "驾驶人年龄", value: "32 岁" },
              { id: "car-ins-info-2", label: "使用地区", value: "Santa Monica, California" },
              { id: "car-ins-info-3", label: "保障日期", value: "2026-12-28 至 2027-01-08" },
              { id: "car-ins-info-4", label: "预计保额", value: "USD 50,000（演示值）" },
              { id: "car-ins-info-5", label: "可接受免赔额", value: "USD 500（演示值）" },
            ],
            criticalCategories: ["地名", "车型", "保额", "保费", "免赔额", "日期", "除外责任"],
            quickExpressions: [
              "请确认保费和免赔额分别是多少。",
              "这项情况是否在保障范围内？",
              "请再说明一次除外责任。",
              "请把保单条款发送到我的邮箱。",
            ],
            planningNote:
              "第一版仅支持英语车险沟通路径；其他当地语言暂不可用，也不作已支持承诺。",
          },
        },
        {
          id: "travel-hotel",
          name: "酒店入住",
          summary: "确认预订、入住时间、押金和早餐安排。",
          available: false,
          badge: "后续规划",
          contactIds: [],
          note: "保留小类结构，第一版不展开通话流程。",
        },
        {
          id: "travel-transport",
          name: "交通出行",
          summary: "确认班次、改签、取车和还车信息。",
          available: false,
          badge: "后续规划",
          contactIds: [],
          note: "保留小类结构，第一版不展开通话流程。",
        },
      ],
    },
    {
      id: "study",
      name: "学习",
      glyph: "学",
      tone: "study",
      tagline: "学校咨询、课程安排与活动沟通",
      scenarios: [
        {
          id: "study-consult",
          name: "学校咨询",
          summary: "咨询课程要求、申请材料和截止日期。",
          available: true,
          badge: "中英路径",
          contactIds: ["contact_study_mock"],
          preset: {
            directionId: "zh-to-en",
            terms: [
              { id: "study-consult-term-1", zh: "申请材料", en: "Application documents", preferred: "required documents" },
              { id: "study-consult-term-2", zh: "截止日期", en: "Deadline", preferred: "application deadline" },
              { id: "study-consult-term-3", zh: "课程要求", en: "Course requirements", preferred: "entry requirements" },
            ],
            keyInfo: [
              { id: "study-consult-info-1", label: "目标课程", value: "Demo Data Analytics" },
              { id: "study-consult-info-2", label: "计划入学时间", value: "2027 年秋季" },
            ],
            criticalCategories: ["日期", "课程名称", "费用"],
            quickExpressions: ["申请截止日期是什么时候？", "还需要补充哪些材料？"],
          },
        },
        {
          id: "study-course",
          name: "课程与活动沟通",
          summary: "沟通课程安排、作业要求和活动报名。",
          available: true,
          badge: "中英路径",
          contactIds: ["contact_study_mock"],
          preset: {
            directionId: "zh-to-en",
            terms: [
              { id: "study-course-term-1", zh: "课程安排", en: "Course schedule", preferred: "class schedule" },
              { id: "study-course-term-2", zh: "作业要求", en: "Assignment requirements", preferred: "submission requirements" },
              { id: "study-course-term-3", zh: "活动报名", en: "Activity registration", preferred: "registration form" },
            ],
            keyInfo: [
              { id: "study-course-info-1", label: "课程编号", value: "DEMO-101" },
              { id: "study-course-info-2", label: "作业提交日", value: "2026-12-30" },
            ],
            criticalCategories: ["日期", "课程编号", "截止时间"],
            quickExpressions: ["作业最晚几点提交？", "活动报名是否已经成功？"],
          },
        },
      ],
    },
  ];

  const genericCall = {
    id: "generic",
    name: "通用翻译电话",
    description: "不加载场景术语，直接使用中文与英语双向实时语音翻译。",
    contactIds: contacts.filter((contact) => contact.eligible).map((contact) => contact.id),
  };

  const seedHistory = [
    {
      id: "artifact-rec-demo-001", // 待接口确认：保存项 ID 规则
      ownerUserId: DEMO_USER_ID, // 待接口确认：服务端归属校验
      callId: "call_mock_seed_001", // 待接口确认：通话 ID
      type: "recording",
      typeLabel: "原声录音",
      title: "国外自驾游车险 · 原声录音",
      moduleId: "travel",
      moduleName: "旅游",
      scenarioId: "travel-insurance",
      scenarioName: "国外自驾游车险",
      contactName: "Harbor Drive Insurance",
      startedAt: "2026-12-16T19:30:00+08:00",
      savedAt: "2026-12-16T19:35:00+08:00",
      durationSec: 246,
      contentSummary: "双方原声：中文（我）+ English（对方）",
      includesTranslatedTts: false,
      playbackUrl: null, // 待接口确认：鉴权播放地址
    },
    {
      id: "artifact-txt-demo-001",
      ownerUserId: DEMO_USER_ID,
      callId: "call_mock_seed_001",
      type: "transcript",
      typeLabel: "原语言记录",
      title: "国外自驾游车险 · 原语言记录",
      moduleId: "travel",
      moduleName: "旅游",
      scenarioId: "travel-insurance",
      scenarioName: "国外自驾游车险",
      contactName: "Harbor Drive Insurance",
      startedAt: "2026-12-16T19:30:00+08:00",
      savedAt: "2026-12-16T19:35:00+08:00",
      durationSec: 246,
      contentSummary: "双方各自原语言文本，按时间顺序排列",
      turns: insuranceMockTurns,
    },
    {
      id: "artifact-txt-demo-002",
      ownerUserId: DEMO_USER_ID,
      callId: "call_mock_seed_002",
      type: "transcript",
      typeLabel: "原语言记录",
      title: "签证电调 · 原语言记录",
      moduleId: "travel",
      moduleName: "旅游",
      scenarioId: "travel-visa",
      scenarioName: "签证电调",
      contactName: "Visa Verification Desk",
      startedAt: "2026-12-15T10:10:00+08:00",
      savedAt: "2026-12-15T10:16:00+08:00",
      durationSec: 178,
      contentSummary: "双方各自原语言文本，按时间顺序排列",
      turns: visaMockTurns,
    },
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function findModule(moduleId) {
    return modules.find((module) => module.id === moduleId) || null;
  }

  function findScenario(scenarioId) {
    for (const module of modules) {
      const scenario = module.scenarios.find((item) => item.id === scenarioId);
      if (scenario) {
        return { module, scenario };
      }
    }
    return null;
  }

  function findContact(contactId) {
    return contacts.find((contact) => contact.id === contactId) || null;
  }

  function getTurnsForScenario(scenarioId) {
    return clone(mockTurnsByScenario[scenarioId] || genericMockTurns);
  }

  NS.mockData = {
    PENDING_LABEL,
    PRIVACY_VERSION,
    DEMO_USER_ID,
    directions,
    contacts,
    modules,
    genericCall,
    seedHistory,
    clone,
    findModule,
    findScenario,
    findContact,
    getTurnsForScenario,
  };
})(globalThis);
