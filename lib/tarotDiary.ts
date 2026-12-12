/**
 * 塔羅日記 lib（lib/tarotDiary.ts）
 * 大阿爾克那 22 張精簡牌資料（欄位取自 data/divinationData.ts 的塔羅結構，
 * 只保留日記需要的名稱／關鍵字／行動建議，不修改原檔）。
 * 日記只存在使用者裝置的 localStorage，不上傳、不接後端。
 */

export interface DiaryCardSide {
  title: string;
  keywords: string[];
  advice: string;
}

export interface DiaryCard {
  id: number;
  name: string;
  nameEn: string;
  symbol: string;
  element: string;
  upright: DiaryCardSide;
  reversed: DiaryCardSide;
}

export const DIARY_CARDS: DiaryCard[] = [
  {
    "id": 0,
    "name": "愚者",
    "nameEn": "The Fool",
    "symbol": "🃏",
    "element": "風",
    "upright": {
      "title": "踏入未知的純粹勇氣",
      "keywords": [
        "新開始",
        "天真無畏",
        "潛力無限",
        "冒險之旅"
      ],
      "advice": "今天試著放下過度縝密的盤算，帶著輕裝上陣的心態踏出第一步；但切記設立停損點，別把盲目當作勇敢。"
    },
    "reversed": {
      "title": "猶豫不決與魯莽衝動的拉扯",
      "keywords": [
        "魯莽行事",
        "過度冒險",
        "裹足不前",
        "缺乏準備"
      ],
      "advice": "停下腳步，重新檢視現實條件。問自己：「若失敗的最糟結果是什麼？我能否承受？」先做好安全繩再起跳。"
    }
  },
  {
    "id": 1,
    "name": "魔術師",
    "nameEn": "The Magician",
    "symbol": "🪄",
    "element": "風",
    "upright": {
      "title": "顯化現實的創生之力",
      "keywords": [
        "主動創造",
        "資源整合",
        "溝通表達",
        "顯化法則"
      ],
      "advice": "今天是你推動關鍵專案、對外溝通提案的黃金期。把精力聚焦在最重要的核心單點，全力以赴貫穿到底。"
    },
    "reversed": {
      "title": "才能錯用與溝通暗流",
      "keywords": [
        "言過其實",
        "手忙腳亂",
        "隱瞞意圖",
        "能量阻滯"
      ],
      "advice": "真誠是唯一的解藥。收起華麗話術，踏實地補齊缺失環節；對於不擅長的事務，勇於對外尋求專家協助。"
    }
  },
  {
    "id": 2,
    "name": "女祭司",
    "nameEn": "The High Priestess",
    "symbol": "📜",
    "element": "水",
    "upright": {
      "title": "深層直覺與靜默智慧",
      "keywords": [
        "內在直覺",
        "秘密潛能",
        "洞察本質",
        "靜心以待"
      ],
      "advice": "信任你在安靜時刻閃過的第一直覺。今天避免在急躁的情緒下簽約或做出承諾，給自己一段獨處書寫時光。"
    },
    "reversed": {
      "title": "直覺失真與過度壓抑",
      "keywords": [
        "內在焦慮",
        "過度理智",
        "忽視直覺",
        "暗處蜚語"
      ],
      "advice": "深呼吸，讓緊縮的胃部放鬆。區分什麼是「客觀事實」，什麼是「腦中劇場」；主動與信任的摯友傾訴心事。"
    }
  },
  {
    "id": 3,
    "name": "皇后",
    "nameEn": "The Empress",
    "symbol": "👑",
    "element": "土",
    "upright": {
      "title": "豐饒繁盛與母性慈愛",
      "keywords": [
        "財富豐饒",
        "滋養照顧",
        "感官喜悅",
        "自然孕育"
      ],
      "advice": "給予自己最好的感官療癒（精油沐浴、優質飲食或大自然漫步）。記得：先把自己注滿，愛才會自然溢向他人。"
    },
    "reversed": {
      "title": "滋養匱乏與過度控制",
      "keywords": [
        "匱乏焦慮",
        "過度干涉",
        "忽視自我",
        "收穫延遲"
      ],
      "advice": "立刻停止為他人承擔不屬於你的責任。劃清心理邊界，把時間與資源重新收回投資在自己身上。"
    }
  },
  {
    "id": 4,
    "name": "皇帝",
    "nameEn": "The Emperor",
    "symbol": "🏛️",
    "element": "火",
    "upright": {
      "title": "穩固秩序與領袖權威",
      "keywords": [
        "組織架構",
        "意志堅定",
        "世俗成就",
        "邊界防禦"
      ],
      "advice": "建立清晰的 SOP 與時間管理日程。但在對人態度上，多一點傾聽與包容，真正的權威來自定海神針般的格局。"
    },
    "reversed": {
      "title": "權力濫用與失控焦慮",
      "keywords": [
        "固執己見",
        "缺乏秩序",
        "挫敗失衡",
        "情緒化決策"
      ],
      "advice": "承認自己的局限性並不丟臉。適度下放權力，給予夥伴嘗試與犯錯的空間，組織反而能展現韌性。"
    }
  },
  {
    "id": 5,
    "name": "教皇",
    "nameEn": "The Hierophant",
    "symbol": "⛪",
    "element": "土",
    "upright": {
      "title": "神聖傳承與心靈導引",
      "keywords": [
        "傳統價值",
        "良師益友",
        "精神皈依",
        "團體歸屬"
      ],
      "advice": "主動向行業前輩、專業顧問或值得尊敬的長者請益；今天遵循正規合規的途徑辦事，切忌走灰色偏門。"
    },
    "reversed": {
      "title": "反骨打破與教條束縛",
      "keywords": [
        "叛逆求變",
        "偽善質疑",
        "另闢蹊徑",
        "思想衝突"
      ],
      "advice": "檢視你的反對是源於追求真正的價值，還是單純的情緒宣洩。在成熟評估代價後，再決定你的獨立路徑。"
    }
  },
  {
    "id": 6,
    "name": "戀人",
    "nameEn": "The Lovers",
    "symbol": "❤️",
    "element": "風",
    "upright": {
      "title": "靈魂契合與重大抉擇",
      "keywords": [
        "真摯連結",
        "價值取捨",
        "身心和諧",
        "命運交會"
      ],
      "advice": "問你的心：「哪一個選擇更符合我希望成為的那個自己？」聽從內在召喚，真誠地做出取捨。"
    },
    "reversed": {
      "title": "溝通斷裂與價值分歧",
      "keywords": [
        "理念不合",
        "誘惑動搖",
        "難以抉擇",
        "關係冷戰"
      ],
      "advice": "放下輸贏的心態，安排一次不被手機打擾的長談。如果價值觀已無法共融，和平退後一步也是一種成熟。"
    }
  },
  {
    "id": 7,
    "name": "戰車",
    "nameEn": "The Chariot",
    "symbol": "🏇",
    "element": "水",
    "upright": {
      "title": "堅毅意志與克服逆境",
      "keywords": [
        "全力以赴",
        "自律掌控",
        "攻克難關",
        "勝利在望"
      ],
      "advice": "設定具體的週目標，運用強大的自律心逐一攻克。只要方向明確，任何阻礙都只是磨礪心性的墊腳石。"
    },
    "reversed": {
      "title": "方向迷失與精力耗竭",
      "keywords": [
        "失控衝撞",
        "疲憊挫折",
        "缺乏耐心",
        "外力受阻"
      ],
      "advice": "立刻把腳從油門移開！這不是前進的時機，而是進廠檢修車況的時候。先休息補眠，重新校正指南針。"
    }
  },
  {
    "id": 8,
    "name": "力量",
    "nameEn": "Strength",
    "symbol": "🦁",
    "element": "火",
    "upright": {
      "title": "以柔克剛的心靈韌性",
      "keywords": [
        "內在耐性",
        "慈悲包容",
        "情緒駕馭",
        "真實勇氣"
      ],
      "advice": "面對衝突時保持微笑與堅定。不需要大聲咆哮，溫和而不可動搖的態度才是最高級的制敵之道。"
    },
    "reversed": {
      "title": "自我懷疑與本能失控",
      "keywords": [
        "恐懼退縮",
        "暴躁宣洩",
        "缺乏自信",
        "精力低迷"
      ],
      "advice": "擁抱你內在受驚嚇的小孩。允許自己今天表現不完美，多做幾次深呼吸，把手放在心口對自己說聲「辛苦了」。"
    }
  },
  {
    "id": 9,
    "name": "隱士",
    "nameEn": "The Hermit",
    "symbol": "🏮",
    "element": "土",
    "upright": {
      "title": "獨處探索與自省明燈",
      "keywords": [
        "退思省察",
        "尋求真理",
        "沈澱歸零",
        "內在光明"
      ],
      "advice": "給自己安排一整天的「數位排毒（Digital Detox）」。關掉通訊軟體，讀一本好書，讓思緒徹底澄清。"
    },
    "reversed": {
      "title": "孤芳自賞與社交孤立",
      "keywords": [
        "自怨自艾",
        "拒絕溝通",
        "過度孤僻",
        "走不出死胡同"
      ],
      "advice": "走出房間，去市場聞聞煙火氣，或主動問候一位老朋友。世界或許不完美，但真實的連結才能溫暖靈魂。"
    }
  },
  {
    "id": 10,
    "name": "命運之輪",
    "nameEn": "Wheel of Fortune",
    "symbol": "☸️",
    "element": "火",
    "upright": {
      "title": "天時轉折與命運契機",
      "keywords": [
        "順應天時",
        "機遇降臨",
        "業力輪轉",
        "關鍵轉捩"
      ],
      "advice": "順水推舟，不要抗拒改變！當機會敲門時，立刻抓住它。記得在得勢時善待他人，為未來的輪轉積福。"
    },
    "reversed": {
      "title": "遭遇阻滯與因果盤整",
      "keywords": [
        "運勢波折",
        "等待時機",
        "打破循環",
        "接受無常"
      ],
      "advice": "既來之，則安之。無常是生命常態，與其抱怨命運不公，不如檢視：「這件事究竟要教會我什麼功課？」"
    }
  },
  {
    "id": 11,
    "name": "正義",
    "nameEn": "Justice",
    "symbol": "⚖️",
    "element": "風",
    "upright": {
      "title": "因果公道與清明抉擇",
      "keywords": [
        "公平正義",
        "理智客觀",
        "契約規範",
        "業力清算"
      ],
      "advice": "仔細審核所有合約條款與文書細節，確保每一步都合法合規。對待爭議，以事實為依據，不偏不倚。"
    },
    "reversed": {
      "title": "遭受不公與偏見盲目",
      "keywords": [
        "合約糾紛",
        "判斷失誤",
        "推諉責任",
        "道德掙扎"
      ],
      "advice": "保存完整證據鏈，尋求專業法律或公正第三方的介入。先為自己做錯的部分承擔責任，才能爭取最大的公道。"
    }
  },
  {
    "id": 12,
    "name": "倒吊人",
    "nameEn": "The Hanged Man",
    "symbol": "🪢",
    "element": "水",
    "upright": {
      "title": "轉換視角與臣服沈潛",
      "keywords": [
        "暫時停滯",
        "換位思考",
        "自我犧牲",
        "靈性頓悟"
      ],
      "advice": "停止徒勞無功的掙扎！當局勢不允許你前進時，靜靜倒過來看世界，你會發現過去未曾注意到的全新盲點。"
    },
    "reversed": {
      "title": "無謂犧牲與抗拒教訓",
      "keywords": [
        "白費心機",
        "固步自封",
        "執迷不悟",
        "自我折磨"
      ],
      "advice": "勇敢解開腳上的繩索！停止做無謂的烈士。學會對不值得的人事物及時止損，你的生命值得更有尊嚴的綻放。"
    }
  },
  {
    "id": 13,
    "name": "死神",
    "nameEn": "Death",
    "symbol": "💀",
    "element": "水",
    "upright": {
      "title": "徹底終結與新生蛻變",
      "keywords": [
        "告別過去",
        "徹底轉型",
        "脫胎換骨",
        "清理重生"
      ],
      "advice": "舉行一次微小的告別儀式（如丟棄舊信物、刪除封存無意義的對話紀錄）。大膽向過去說再見，準備迎接新生。"
    },
    "reversed": {
      "title": "抗拒改變與苟延殘喘",
      "keywords": [
        "懼怕失去",
        "拖泥帶水",
        "苟延殘喘",
        "無法自拔"
      ],
      "advice": "長痛不如短痛。勇敢剪斷那條讓你窒息的牽絆，給自己三個月的療傷期，你會發現天從來沒有塌下來。"
    }
  },
  {
    "id": 14,
    "name": "節制",
    "nameEn": "Temperance",
    "symbol": "🏺",
    "element": "火",
    "upright": {
      "title": "中庸調和與身心平衡",
      "keywords": [
        "動態平衡",
        "融合轉化",
        "耐性調適",
        "療癒淨化"
      ],
      "advice": "練習在極端的兩者間尋求第三種解法（雙贏架構）。調整作息飲食，讓水分與睡眠帶走體內累積的毒素。"
    },
    "reversed": {
      "title": "失衡失調與溝通短路",
      "keywords": [
        "極端失控",
        "身心失衡",
        "缺乏耐心",
        "理念衝突"
      ],
      "advice": "立刻煞車！今天提早一小時上床睡覺。把日程表上的非必要事項刪除 30%，重新找回生活的呼吸節奏。"
    }
  },
  {
    "id": 15,
    "name": "惡魔",
    "nameEn": "The Devil",
    "symbol": "⛓️",
    "element": "土",
    "upright": {
      "title": "執念束縛與慾望誘惑",
      "keywords": [
        "物質執著",
        "有毒關係",
        "短利誘惑",
        "隱蔽成癮"
      ],
      "advice": "審視你目前深陷其中的合約、投資或親密關係：它帶給你的是真正的力量，還是讓你每晚難以安枕的恐懼？"
    },
    "reversed": {
      "title": "打破枷鎖與重獲自由",
      "keywords": [
        "覺醒解套",
        "看清真相",
        "戒除依賴",
        "找回主權"
      ],
      "advice": "斬斷所有幻想！封鎖有毒對象的聯絡方式，堅定地走出那扇門。只要你願意，沒有人能囚禁一個覺醒的靈魂。"
    }
  },
  {
    "id": 16,
    "name": "高塔",
    "nameEn": "The Tower",
    "symbol": "⚡",
    "element": "火",
    "upright": {
      "title": "驟變崩塌與虛妄打破",
      "keywords": [
        "突發震撼",
        "謊言粉碎",
        "幻象破滅",
        "被迫重啟"
      ],
      "advice": "這不是世界末日，而是命運在為你掃除阻礙！坦然接受現狀的瓦解，深呼吸，真正的真金不怕烈火淬煉。"
    },
    "reversed": {
      "title": "災後餘波與抗拒崩塌",
      "keywords": [
        "苟且偷安",
        "逃過一劫",
        "恐懼後怕",
        "重建延宕"
      ],
      "advice": "挽起袖子，從廢墟中挑選依然完好的基石。這是一次重新打造堅固人生的機會，這一次，把地基打得更深更牢。"
    }
  },
  {
    "id": 17,
    "name": "星星",
    "nameEn": "The Star",
    "symbol": "⭐",
    "element": "風",
    "upright": {
      "title": "希望曙光與靈性療癒",
      "keywords": [
        "希望重現",
        "靈感湧現",
        "平靜澄澈",
        "宇宙恩典"
      ],
      "advice": "保持樂觀與信心，宇宙正在為你鋪路。今天非常適合從事藝術創作、身心靈療癒或為自己制定長期願景。"
    },
    "reversed": {
      "title": "信心動搖與期望落空",
      "keywords": [
        "迷失方向",
        "悲觀失望",
        "才思枯竭",
        "忽視善意"
      ],
      "advice": "即使在最黑暗的夜裡，星星也依然在那裡，只是被雲層遮蔽。專注做好今天的一件小事，信心會慢慢回流。"
    }
  },
  {
    "id": 18,
    "name": "月亮",
    "nameEn": "The Moon",
    "symbol": "🌙",
    "element": "水",
    "upright": {
      "title": "潛意識迷霧與不安幻象",
      "keywords": [
        "焦慮恐懼",
        "隱秘未明",
        "情緒波動",
        "幻相迷蹤"
      ],
      "advice": "不要在夜深人靜或情緒激動時做任何重大決定！點一盞溫暖的燈，把擔憂一條條寫在紙上，白晝到來時迷霧自散。"
    },
    "reversed": {
      "title": "真相大白與迷霧散去",
      "keywords": [
        "揭開謊言",
        "克服恐懼",
        "走出低谷",
        "撥雲見日"
      ],
      "advice": "勇敢直視真相。無論現實有多骨感，都比活在猜忌中更有力量。清理有毒的人際幻象，腳踏實地前行。"
    }
  },
  {
    "id": 19,
    "name": "太陽",
    "nameEn": "The Sun",
    "symbol": "☀️",
    "element": "火",
    "upright": {
      "title": "光明熾熱與豐盛喜悅",
      "keywords": [
        "成功勝利",
        "純真熱忱",
        "活力充沛",
        "備受肯定"
      ],
      "advice": "盡情展現你的才華與熱情！現在是爭取升遷、公開發表或慶祝成果的最佳時刻。記得用溫暖的光芒去照亮他人。"
    },
    "reversed": {
      "title": "暫時烏雲與過度消耗",
      "keywords": [
        "暫時延遲",
        "精力過耗",
        "盲目自大",
        "缺乏耐心"
      ],
      "advice": "調低不切實際的期望值。慶祝那些微小的進步，給自己放個小假曬曬太陽，補充消耗殆盡的陽性能量。"
    }
  },
  {
    "id": 20,
    "name": "審判",
    "nameEn": "Judgement",
    "symbol": "📯",
    "element": "火",
    "upright": {
      "title": "靈魂覺醒與重大重生",
      "keywords": [
        "命運召喚",
        "洗心革面",
        "業力清白",
        "關鍵裁決"
      ],
      "advice": "響應你靈魂最深處的天命召喚！放下所有過往的包袱與悔恨，以全新升級的姿態展開人生的下一個篇章。"
    },
    "reversed": {
      "title": "逃避召喚與自怨自艾",
      "keywords": [
        "猶豫錯失",
        "害怕審判",
        "拒絕悔改",
        "沉溺過去"
      ],
      "advice": "誠實地面對自己的良心與過失。真誠地道歉、勇敢地補償，只有真正放下愧疚，你才能重新挺直腰桿。"
    }
  },
  {
    "id": 21,
    "name": "世界",
    "nameEn": "The World",
    "symbol": "🌍",
    "element": "土",
    "upright": {
      "title": "圓滿大成與全新維度",
      "keywords": [
        "圓滿成功",
        "整合無瑕",
        "世界視野",
        "升級跨界"
      ],
      "advice": "好好犒賞並感謝一路走來不曾放棄的自己！享受當下的圓滿，然後張開雙臂，準備迎接更廣闊的世界版圖。"
    },
    "reversed": {
      "title": "臨門一腳與未竟之志",
      "keywords": [
        "欠缺缺憾",
        "延遲完成",
        "眼高手低",
        "封閉視野"
      ],
      "advice": "「完成優於完美！」深吸一口氣，把最後的收尾工作做完。先推向世界接受檢驗，再持續迭代優化。"
    }
  }
];

export interface DiaryEntry {
  /** 本地日期 YYYY-MM-DD */
  date: string;
  cardId: number;
  reversed: boolean;
  mood: string;
  note: string;
  /** 今日重抽次數（第一次抽為 0） */
  redrawCount: number;
  updatedAt: number;
}

export const MOODS = ['開心', '平靜', '期待', '感恩', '疲憊', '焦慮', '低落', '想放空'] as const;

const STORAGE_KEY = 'omni-tarot-diary-v1';

export function todayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidEntry(value: unknown): value is DiaryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.date === 'string' &&
    typeof e.cardId === 'number' &&
    e.cardId >= 0 &&
    e.cardId < DIARY_CARDS.length &&
    typeof e.reversed === 'boolean'
  );
}

/** 讀取全部日記（新到舊排序）；任何異常都回傳空陣列 */
export function loadDiary(): DiaryEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidEntry)
      .map((e) => ({
        date: e.date,
        cardId: e.cardId,
        reversed: e.reversed,
        mood: typeof e.mood === 'string' ? e.mood : '',
        note: typeof e.note === 'string' ? e.note : '',
        redrawCount: typeof e.redrawCount === 'number' ? e.redrawCount : 0,
        updatedAt: typeof e.updatedAt === 'number' ? e.updatedAt : 0,
      }))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch {
    return [];
  }
}

export function saveDiary(entries: DiaryEntry[]): boolean {
  try {
    if (typeof window === 'undefined') return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

/** 隨機抽一張（正逆位各半） */
export function drawCard(): { cardId: number; reversed: boolean } {
  return {
    cardId: Math.floor(Math.random() * DIARY_CARDS.length),
    reversed: Math.random() < 0.5,
  };
}

/** 連續記錄天數（含今天或昨天起算，避免晚上還沒寫就歸零） */
export function calcStreak(entries: DiaryEntry[]): number {
  if (entries.length === 0) return 0;
  const dates = new Set(entries.map((e) => e.date));
  const cursor = new Date();
  if (!dates.has(todayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dates.has(todayKey(cursor))) return 0;
  }
  let streak = 0;
  while (dates.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
