/**
 * 五大測算「做深」解讀組裝層（lib/deepReading.ts）
 *
 * 原則：
 * - 只引用既有引擎已算出的命盤資料（ziweiEngine / baziEngine /
 *   westernAstrology / numerologyEngine / 塔羅牌庫），不重算一套命盤。
 * - 使用者在首頁選的問題（store/useProfileStore 的 intent：感情／事業／
 *   財運／健康／今年運勢）會改變「重點段落」與結尾行動建議，
 *   同一張盤問不同問題，看到的重點與建議不同。
 * - 純前端字串組裝，無隨機、無 API、無付費牆邏輯。
 */
import type {
  BaziChartData,
  NumerologyChartData,
  WesternAstrologyChartData,
  ZiweiChartData,
  ZiweiPalace,
} from '@/types/astrology';
import type { TarotCard } from '@/data/divinationData';
import {
  QUESTION_INTENT_LABELS,
  type QuestionIntent,
} from '@/store/useProfileStore';

export interface DeepReadingSection {
  title: string;
  body: string;
}

export interface DeepReading {
  /** 一句話標題，引用命盤關鍵細節 */
  headline: string;
  /** 命盤引用標籤（讓使用者一眼看到解讀依據） */
  citations: string[];
  /** 主體解讀段落 */
  sections: DeepReadingSection[];
  /** 依所選問題的重點段落標題 */
  focusTitle: string;
  /** 依所選問題的重點段落內文 */
  focusBody: string;
  /** 結尾行動建議（依問題調整） */
  actions: string[];
}

const INTENT_FOCUS_TITLE: Record<QuestionIntent, string> = {
  love: '你問感情——先看這裡',
  career: '你問事業——先看這裡',
  wealth: '你問財運——先看這裡',
  health: '你問健康——先看這裡',
  year: '你問今年運勢——先看這裡',
};

function focusTitleOf(intent: QuestionIntent | null): string {
  return intent ? INTENT_FOCUS_TITLE[intent] : '整體重點（選一個問題會更聚焦）';
}

const NO_INTENT_HINT =
  '你還沒選最想問的問題——點上方「感情／事業／財運／健康／今年運勢」任一個，這一段與結尾建議就會換成那個問題的專屬重點。';

// ============================================================
// 紫微斗數
// ============================================================

/** 十四主星一詞性格（只作引用時的白話註解） */
const ZIWEI_STAR_TRAIT: Record<string, string> = {
  紫微: '帝王星，重視格局與被尊重',
  天機: '智多星，腦筋快、善謀略',
  太陽: '博愛發光，樂於照顧與付出',
  武曲: '財星將星，務實果決、重執行',
  天同: '福星，溫和知足、重感受',
  廉貞: '囚星，愛憎分明、重原則',
  天府: '庫星，穩重包容、善守成',
  太陰: '月亮星，細膩內斂、重安全感',
  貪狼: '桃花才藝星，多才多慾、善交際',
  巨門: '口舌星，善辯析、重真相',
  天相: '印星，公正體貼、重形象',
  天梁: '蔭星，沉穩正直、愛照顧人',
  七殺: '將星，獨立果敢、不服輸',
  破軍: '耗星，敢破敢立、求新求變',
};

function palaceStarsText(palace: ZiweiPalace): string {
  if (palace.majorStars.length === 0) {
    return '無主星（借對宮星曜論斷，個性更受環境與對象影響）';
  }
  return palace.majorStars
    .map((s) => `${s.name}${s.brightness ? `（${s.brightness}）` : ''}${s.mutagen ? `化${s.mutagen}` : ''}`)
    .join('、');
}

/** 宮名標籤：命宮本身已含「宮」字，其餘宮名補上，避免「命宮宮」 */
function palaceLabel(name: string): string {
  return name.endsWith('宮') ? name : `${name}宮`;
}

function findPalaceByName(ziwei: ZiweiChartData, name: string): ZiweiPalace {
  return ziwei.palaces.find((p) => p.name === name) || ziwei.palaces[0];
}

const ZIWEI_INTENT_PALACE: Record<QuestionIntent, string> = {
  love: '夫妻',
  career: '官祿',
  wealth: '財帛',
  health: '疾厄',
  year: '命宮',
};

const ZIWEI_INTENT_ACTIONS: Record<QuestionIntent, (palace: ZiweiPalace) => string[]> = {
  love: (p) => [
    `夫妻宮坐${palaceStarsText(p)}：先寫下你真正需要的相處方式（不是理想型清單），下次心動時拿出來對照。`,
    '本週主動釋出一次善意訊號——傳一則不帶目的的關心訊息，讓關係有機會流動。',
    '若已有伴侶，約一次不談手機的散步，把最近沒說出口的小事輕輕說出來。',
  ],
  career: (p) => [
    `官祿宮坐${palaceStarsText(p)}：把你最想被看見的一項能力，寫成一句話放在履歷／自我介紹最前面。`,
    '本週找一位你欣賞的前輩或同事，請教一個具體問題，貴人運要靠主動開口啟動。',
    '把手邊工作分成「累積作品」與「只是忙」兩類，前者每天先做 30 分鐘。',
  ],
  wealth: (p) => [
    `財帛宮坐${palaceStarsText(p)}：本週盤點一次固定支出，砍掉一個用不到的訂閱，替財庫清出空間。`,
    '設定一個「先存後花」的自動轉帳金額，哪怕只是小額，財帛宮最怕只進不出或只出不進。',
    '遇到衝動購物先放購物車 24 小時，隔天還想要再買——這是給財星的緩衝。',
  ],
  health: (p) => [
    `疾厄宮坐${palaceStarsText(p)}：先顧睡眠，連續三天在固定時間放下手機上床，身體修復從規律開始。`,
    '本週安排兩次 20 分鐘的溫和活動（散步、伸展都可以），重點是持續不是強度。',
    '若有長期不適請就醫檢查，命盤提醒的是生活節奏，不能取代醫療判斷。',
  ],
  year: (p) => [
    `今年先守住命宮主星${palaceStarsText(p)}的節奏：把年度目標縮成一件最重要的事，其餘排隊。`,
    '每季給自己一個小里程碑並記錄下來，年底回頭看會發現運勢其實是累積出來的。',
    '遷移宮主外出與際遇，今年多走出熟悉圈子一次，新機會多半藏在陌生場合。',
  ],
};

export function buildZiweiDeepReading(
  ziwei: ZiweiChartData,
  intent: QuestionIntent | null,
): DeepReading {
  const ming = findPalaceByName(ziwei, '命宮');
  const mingStars = ming.majorStars.map((s) => s.name);
  const mingTrait = mingStars
    .map((name) => ZIWEI_STAR_TRAIT[name])
    .filter(Boolean)
    .join('；');

  // 三方四正：命宮、財帛、官祿互為三方（地支相隔四位），遷移為對宮。
  // 宮位資料的 index 為地支序（0=子…11=亥），故以 mingPalaceIndex 推算，
  // 再用宮名驗證，確保引用的是引擎排出的實際宮位。
  const byIndex = (offset: number) =>
    ziwei.palaces.find((p) => p.index === (ziwei.mingPalaceIndex + offset) % 12);
  const triad = [byIndex(0), byIndex(4), byIndex(8)].filter(
    (p): p is ZiweiPalace => Boolean(p),
  );
  const opposite = byIndex(6);
  const triadText = triad
    .map((p) => `${palaceLabel(p.name)}（${p.earthlyBranch}）坐${palaceStarsText(p)}`)
    .join('、');

  const bodyPalace = ziwei.palaces.find((p) => p.isBodyPalace);
  const mutagenStars = ziwei.palaces.flatMap((p) =>
    p.majorStars
      .filter((s) => s.mutagen)
      .map((s) => `${s.name}化${s.mutagen}在${palaceLabel(p.name)}`),
  );

  const focusPalace = intent
    ? findPalaceByName(ziwei, ZIWEI_INTENT_PALACE[intent])
    : ming;
  const focusBody = intent
    ? `你問的是「${QUESTION_INTENT_LABELS[intent]}」，紫微先看${palaceLabel(focusPalace.name)}：你的${palaceLabel(focusPalace.name)}在${focusPalace.earthlyBranch}位，坐${palaceStarsText(focusPalace)}${focusPalace.minorStars.length > 0 ? `，另有${focusPalace.minorStars.join('、')}同宮` : ''}。${
        focusPalace.majorStars[0]
          ? `${focusPalace.majorStars[0].name}是${ZIWEI_STAR_TRAIT[focusPalace.majorStars[0].name] || '主星'}，所以你在${QUESTION_INTENT_LABELS[intent]}這件事上的慣性模式，會帶著這顆星的色彩——順著它的長處用力，比硬改個性更有效。`
          : `${palaceLabel(focusPalace.name)}無主星，這個領域的際遇較容易被對象與環境牽動，更需要你先立好自己的原則。`
      }同時別忘了命宮${mingStars.join('、') || '無主星'}是你做決定的底色，${palaceLabel(focusPalace.name)}的星曜是舞台、命宮是演員，兩者一起看才準。`
    : `你的命宮在${ming.earthlyBranch}位，坐${palaceStarsText(ming)}。${NO_INTENT_HINT}`;

  return {
    headline: `命宮${mingStars.join('、') || '無主星'}坐${ming.earthlyBranch}位・${ziwei.fiveElementsBureau}`,
    citations: [
      `命宮：${palaceStarsText(ming)}`,
      `五行局：${ziwei.fiveElementsBureau}`,
      `命主${ziwei.lifeMasterStar}・身主${ziwei.bodyMasterStar}`,
      ...(bodyPalace ? [`身宮在${palaceLabel(bodyPalace.name)}`] : []),
      ...mutagenStars.slice(0, 4),
    ],
    sections: [
      {
        title: '命宮主星：你出場的方式',
        body: `你的命宮落在${ming.earthlyBranch}位，主星是${palaceStarsText(ming)}${mingTrait ? `——${mingTrait}` : ''}。命主星${ziwei.lifeMasterStar}、身主星${ziwei.bodyMasterStar}，加上${ziwei.fiveElementsBureau}的節奏，決定了你人生大限推進的步調${bodyPalace ? `；身宮落在${palaceLabel(bodyPalace.name)}，代表你後天最願意投入心力的領域在「${bodyPalace.name}」這一塊` : ''}。`,
      },
      {
        title: '三方四正：命盤的骨架',
        body: `紫微論命不只看命宮，還要看三方四正——你的${triadText}${opposite ? `，對宮遷移宮（${opposite.earthlyBranch}）坐${palaceStarsText(opposite)}` : ''}。命宮是自我、財帛是資源、官祿是舞台、遷移是外在際遇，四宮星曜互相牽動：哪一宮星曜最亮，哪個領域通常就是你人生的主場；哪一宮偏弱，就用其他三宮的長處去補。`,
      },
      ...(mutagenStars.length > 0
        ? [
            {
              title: '四化飛星：今年的動態線索',
              body: `你的盤上四化分布是：${mutagenStars.join('、')}。化祿是機會與資源流入處、化權是掌控與承擔、化科是名聲與貴人、化忌是需要耐心處理的功課。看四化落在哪一宮，就知道今年的能量主要在哪個生活領域流動。`,
            },
          ]
        : []),
    ],
    focusTitle: focusTitleOf(intent),
    focusBody,
    actions: intent
      ? ZIWEI_INTENT_ACTIONS[intent](focusPalace)
      : [
          '先選一個你最想問的問題（上方按鈕），解讀重點與建議會立刻換成那個領域的版本。',
          `記住你的命宮主星是${mingStars.join('、') || '無主星'}，下次自我介紹時，試著用它的特質描述自己。`,
          '把三方四正四個宮位的主星各寫一句話，你會看見自己人生的主場與補強點。',
        ],
  };
}

// ============================================================
// 八字四柱
// ============================================================

const ELEMENT_LABEL: Record<string, string> = {
  wood: '木',
  fire: '火',
  earth: '土',
  metal: '金',
  water: '水',
};

const ELEMENT_TRAIT: Record<string, string> = {
  木: '生發與成長，喜歡規劃與開創',
  火: '熱情與表達，行動力與感染力強',
  土: '承載與穩定，重承諾、能扛事',
  金: '決斷與收斂，重原則與效率',
  水: '流動與智慧，善變通、直覺敏銳',
};

const ELEMENT_CARE: Record<string, string> = {
  木: '肝膽與筋骨伸展，多走動、多看綠色植物讓眼睛休息',
  火: '心血管與睡眠品質，晚上少滑手機、讓心靜下來',
  土: '脾胃消化，飲食規律、少吃生冷',
  金: '呼吸道與皮膚，保持空氣流通、注意保濕',
  水: '腎與泌尿、腰部保暖，多喝水、少熬夜',
};

function tenGodCounts(bazi: BaziChartData): { name: string; count: number }[] {
  const pillars = [bazi.yearPillar, bazi.monthPillar, bazi.dayPillar, bazi.hourPillar];
  const counts = new Map<string, number>();
  for (const p of pillars) {
    if (p.tenGod && p.tenGod !== '日主') {
      counts.set(p.tenGod, (counts.get(p.tenGod) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function buildBaziDeepReading(
  bazi: BaziChartData,
  gender: 'male' | 'female' | null,
  intent: QuestionIntent | null,
): DeepReading {
  const scores = Object.entries(bazi.elementScores) as [string, number][];
  const total = scores.reduce((sum, [, v]) => sum + v, 0) || 1;
  const sorted = [...scores].sort((a, b) => b[1] - a[1]);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  const pct = (v: number) => Math.round((v / total) * 100);
  const gods = tenGodCounts(bazi);
  const topGod = gods[0];

  const pillarsText = `年柱${bazi.yearPillar.heavenlyStem}${bazi.yearPillar.earthlyBranch}、月柱${bazi.monthPillar.heavenlyStem}${bazi.monthPillar.earthlyBranch}、日柱${bazi.dayPillar.heavenlyStem}${bazi.dayPillar.earthlyBranch}、時柱${bazi.hourPillar.heavenlyStem}${bazi.hourPillar.earthlyBranch}`;

  // 依問題挑對應十神：感情看配偶星、事業看官殺與印、財運看財星
  const spouseGods = gender === 'female' ? ['正官', '七殺'] : ['正財', '偏財'];
  const findGod = (names: string[]) => gods.find((g) => names.includes(g.name));
  const intentGod: Record<QuestionIntent, { names: string[]; label: string }> = {
    love: { names: spouseGods, label: gender === 'female' ? '夫星（正官／七殺）' : '妻星（正財／偏財）' },
    career: { names: ['正官', '七殺', '正印', '偏印'], label: '官殺與印星（事業與貴人）' },
    wealth: { names: ['正財', '偏財'], label: '財星（正財／偏財）' },
    health: { names: [], label: '五行平衡' },
    year: { names: [], label: '日主與五行調候' },
  };

  let focusBody: string;
  let actions: string[];
  if (!intent) {
    focusBody = `你的日主是${bazi.dayMaster}（${bazi.dayMasterElement}），出生在${bazi.solarTerm}前後。${NO_INTENT_HINT}`;
    actions = [
      '先選一個你最想問的問題（上方按鈕），這一段會換成對應十神的專屬解讀。',
      `你的五行最弱是${ELEMENT_LABEL[weakest[0]]}（${pct(weakest[1])}%），日常多接觸${ELEMENT_LABEL[weakest[0]]}的顏色與活動，就是最簡單的補運。`,
      '把四柱干支抄下來，之後看流年時對照會很有感。',
    ];
  } else if (intent === 'health') {
    focusBody = `你問健康，八字先看五行平衡：你的五行以${ELEMENT_LABEL[strongest[0]]}最旺（${pct(strongest[1])}%）、${ELEMENT_LABEL[weakest[0]]}最弱（${pct(weakest[1])}%）。日主${bazi.dayMaster}屬${bazi.dayMasterElement}，先天體質的功課多半落在最弱的${ELEMENT_LABEL[weakest[0]]}這一塊——日常可以多留意${ELEMENT_CARE[ELEMENT_LABEL[weakest[0]]]}。這是生活節奏的提醒，若有實際不適請就醫，不要用命盤代替檢查。`;
    actions = [
      `本週針對${ELEMENT_LABEL[weakest[0]]}做一件小事：${ELEMENT_CARE[ELEMENT_LABEL[weakest[0]]]}。`,
      '固定睡眠時間三天，八字講調候，身體的「候」就是規律。',
      '安排一次久未做的健康檢查，把未知變成已知最安心。',
    ];
  } else if (intent === 'year') {
    focusBody = `你問今年運勢，先看日主與調候：你是${bazi.dayMaster}${bazi.dayMasterElement}日主，出生節氣${bazi.solarTerm}，五行最需要補的是${ELEMENT_LABEL[weakest[0]]}（僅佔${pct(weakest[1])}%），最旺的是${ELEMENT_LABEL[strongest[0]]}（${pct(strongest[1])}%）。今年凡是能幫你補${ELEMENT_LABEL[weakest[0]]}的人、事、環境，都是你的順風；反之，${ELEMENT_LABEL[strongest[0]]}過旺時容易用力過猛，記得留白。`;
    actions = [
      `今年的關鍵字是「補${ELEMENT_LABEL[weakest[0]]}」：在穿著、座位、行程裡刻意加入${ELEMENT_LABEL[weakest[0]]}的元素。`,
      '把年度目標寫下來貼在看得到的地方，日主需要方向感才不耗散。',
      '每季回顧一次：哪件事讓你覺得順？那通常就是補對了五行。',
    ];
  } else {
    const spec = intentGod[intent];
    const found = findGod(spec.names);
    focusBody = found
      ? `你問的是「${QUESTION_INTENT_LABELS[intent]}」，八字先看${spec.label}：你的四柱天干中出現${found.name}（共 ${found.count} 處），代表這個領域在你命盤裡有明確的「座位」，不是空白——機會來的時候你接得住，關鍵是主動經營而不是等。配合日主${bazi.dayMaster}${bazi.dayMasterElement}的底色，你在${QUESTION_INTENT_LABELS[intent]}上的優勢是${ELEMENT_TRAIT[bazi.dayMasterElement]}。`
      : `你問的是「${QUESTION_INTENT_LABELS[intent]}」，八字先看${spec.label}：你的四柱天干中${spec.label}未直接透出，代表這個領域的緣分多藏在地支與流年裡——不是沒有，而是需要時機與主動創造場合去引動。日主${bazi.dayMaster}${bazi.dayMasterElement}的你，優勢是${ELEMENT_TRAIT[bazi.dayMasterElement]}，先把自己活成對的狀態，緣分比較容易靠過來。`;
    const actionMap: Record<'love' | 'career' | 'wealth', string[]> = {
      love: [
        '本週主動創造一個見面場合（聚餐、課程、運動都好），配偶星藏著的人更需要場合引動。',
        '寫下三個你在關係裡的底線與三個期待，下次心動先對照再投入。',
        '對身邊的人多一點具體的感謝，桃花常常從好感累積開始。',
      ],
      career: [
        '把最近一項成果整理成一頁紙，本週找機會讓主管或客戶看見。',
        '官殺主責任、印星主貴人：主動接一件有挑戰但做得到的事，貴人多半在做事時出現。',
        '更新你的專業清單，砍掉不再想做的，事業運需要聚焦。',
      ],
      wealth: [
        '盤點一次收入來源，找出最有機會長大的那一條，本月多投入兩成時間。',
        '設定自動儲蓄，哪怕小額——財星需要「庫」，先有庫才聚財。',
        '本週避免為面子花錢，財運最怕漏在情緒消費。',
      ],
    };
    actions = actionMap[intent];
  }

  return {
    headline: `${bazi.dayMaster}${bazi.dayMasterElement}日主・${bazi.solarTerm}生人`,
    citations: [
      pillarsText,
      `日主：${bazi.dayMaster}（${bazi.dayMasterElement}）`,
      `五行最旺${ELEMENT_LABEL[strongest[0]]} ${pct(strongest[1])}%・最弱${ELEMENT_LABEL[weakest[0]]} ${pct(weakest[1])}%`,
      ...(topGod ? [`天干十神以${topGod.name}最突出`] : []),
      `日柱納音：${bazi.dayPillar.nayin}`,
    ],
    sections: [
      {
        title: '日主元神：你的核心材質',
        body: `你的日主是${bazi.dayMaster}，五行屬${bazi.dayMasterElement}——${ELEMENT_TRAIT[bazi.dayMasterElement]}。四柱為${pillarsText}，出生在${bazi.solarTerm}節氣前後，日柱納音${bazi.dayPillar.nayin}。日主就是「你自己」在命盤裡的代表，其他七個字都是圍繞著它發生的關係。`,
      },
      {
        title: '五行強弱：你的能量配比',
        body: `你的五行分佈是${sorted.map(([k, v]) => `${ELEMENT_LABEL[k]} ${pct(v)}%`).join('、')}。${ELEMENT_LABEL[strongest[0]]}最旺，代表你天生${ELEMENT_TRAIT[ELEMENT_LABEL[strongest[0]]]}的特質最明顯；${ELEMENT_LABEL[weakest[0]]}最弱，是需要後天刻意補的功課——補的方法不用玄，日常多接觸${ELEMENT_LABEL[weakest[0]]}對應的顏色、食物、活動與人，就是最落地的調候。`,
      },
      {
        title: '十神格局：你與世界打交道的方式',
        body:
          gods.length > 0
            ? `你的四柱天干十神分布：${gods.map((g) => `${g.name}×${g.count}`).join('、')}。最突出的是${topGod.name}，這是你最習慣的人生角色——別人眼中的你，很大一部分就是這個十神的樣子。十神不是好壞標籤，而是你處理感情、事業、財富時最順手的工具箱。`
            : '你的四柱天干以日主為中心，十神分布平均，代表你的人生角色彈性大、適應力強。',
      },
    ],
    focusTitle: focusTitleOf(intent),
    focusBody,
    actions,
  };
}

// ============================================================
// 西洋占星
// ============================================================

const HOUSE_MEANING: Record<number, string> = {
  1: '自我形象與出場方式',
  2: '金錢價值與自我價值感',
  3: '溝通學習與手足鄰里',
  4: '家庭根源與內在安全感',
  5: '戀愛創造與玩樂',
  6: '日常工作與健康習慣',
  7: '伴侶合作與一對一關係',
  8: '親密融合與共享資源',
  9: '遠行哲學與高等學習',
  10: '事業成就與社會地位',
  11: '朋友社群與理想願景',
  12: '潛意識與幕後沉澱',
};

function planetOf(western: WesternAstrologyChartData, name: string) {
  return western.planets.find((p) => p.name === name);
}

function planetText(western: WesternAstrologyChartData, name: string): string {
  const p = planetOf(western, name);
  if (!p) return `${name}資料不足`;
  return `${name}在${p.sign}第 ${p.house} 宮${p.isRetrograde ? '（逆行）' : ''}`;
}

export function buildAstrologyDeepReading(
  western: WesternAstrologyChartData,
  intent: QuestionIntent | null,
): DeepReading {
  const sun = planetOf(western, '太陽');
  const moon = planetOf(western, '月亮');
  const venus = planetOf(western, '金星');
  const jupiter = planetOf(western, '木星');
  const saturn = planetOf(western, '土星');

  // 最緊密的相位（容許度最小）優先引用
  const tightAspects = [...western.aspects].sort((a, b) => a.orb - b.orb).slice(0, 3);
  const aspectText = tightAspects
    .map((a) => `${a.planet1}與${a.planet2}${a.aspectName}（容許度 ${a.orb.toFixed(1)}°）`)
    .join('、');

  let focusBody: string;
  let actions: string[];
  if (!intent) {
    focusBody = `你的太陽${western.sunSign}、月亮${western.moonSign}、上升${western.risingSign}。${NO_INTENT_HINT}`;
    actions = [
      '先選一個你最想問的問題（上方按鈕），這一段會換成對應行星與宮位的專屬解讀。',
      `記住你的上升是${western.risingSign}，那是別人對你的第一印象，善用它當開場。`,
      '今晚抬頭看一下月亮，想想你的月亮星座需要什麼樣的安慰。',
    ];
  } else if (intent === 'love') {
    focusBody = `你問感情，占星先看金星與火星：你的${planetText(western, '金星')}，代表你喜歡什麼、被什麼吸引，落在第 ${venus?.house ?? '-'} 宮（${HOUSE_MEANING[venus?.house ?? 5]}）是你最容易遇見心動的場景；${planetText(western, '火星')}是你主動追求與慾望的節奏。再加上月亮${western.moonSign}的安全感需求——感情裡真正讓你安心的，往往不是對方的條件，而是他能不能接住你的月亮。`;
    actions = [
      `本週去一次金星第 ${venus?.house ?? 5} 宮的場景（${HOUSE_MEANING[venus?.house ?? 5]}），心動多半在那裡發生。`,
      '寫下你「被愛的感覺」具體長什麼樣子，下次用它而不是用條件篩選對象。',
      '對喜歡的人表達一次欣賞，金星的能量需要先流動才會回流。',
    ];
  } else if (intent === 'career') {
    focusBody = `你問事業，占星先看天頂與土星：你的天頂在${western.midheaven.sign}，是你在社會上想成為的樣子；${planetText(western, '土星')}是你需要下苦功、但也最能累積權威的領域（第 ${saturn?.house ?? '-'} 宮：${HOUSE_MEANING[saturn?.house ?? 10]}）。太陽${western.sunSign}落在第 ${sun?.house ?? '-'} 宮（${HOUSE_MEANING[sun?.house ?? 10]}），那是你發光的主場——事業選擇往太陽宮位靠，通常最不費力。`;
    actions = [
      `把工作內容往太陽第 ${sun?.house ?? 10} 宮（${HOUSE_MEANING[sun?.house ?? 10]}）靠攏一點，那是你的發光區。`,
      '土星的功課躲不掉：本週主動處理一件一直拖著的難事，權威感就是這樣累積的。',
      '更新一次自我介紹，用天頂星座的形象描述你的專業定位。',
    ];
  } else if (intent === 'wealth') {
    const secondHousePlanets = western.planets.filter((p) => p.house === 2);
    focusBody = `你問財運，占星先看第 2 宮與木星：你的第 2 宮（金錢價值）${secondHousePlanets.length > 0 ? `有${secondHousePlanets.map((p) => p.name).join('、')}坐鎮，賺錢方式帶著這些行星的色彩` : '無行星坐鎮，財運較靠宮主星與流年引動，適合穩扎穩打'}；${planetText(western, '木星')}是你的擴張與幸運所在，第 ${jupiter?.house ?? '-'} 宮（${HOUSE_MEANING[jupiter?.house ?? 2]}）是你最容易遇到機會的領域。金星${venus?.sign ?? ''}也影響你花錢的品味——先分清「投資自己」與「安慰自己」。`;
    actions = [
      `本月把資源往木星第 ${jupiter?.house ?? 2} 宮（${HOUSE_MEANING[jupiter?.house ?? 2]}）傾斜，機會在那裡比較多。`,
      '盤點固定支出，砍一個用不到的訂閱，替第 2 宮清出空間。',
      '設定一筆「學習預算」，木星最喜歡投資在成長上。',
    ];
  } else if (intent === 'health') {
    const sixthHousePlanets = western.planets.filter((p) => p.house === 6);
    focusBody = `你問健康，占星先看第 6 宮與月亮：你的第 6 宮（日常與健康習慣）${sixthHousePlanets.length > 0 ? `有${sixthHousePlanets.map((p) => p.name).join('、')}，日常節奏容易被這些行星牽動` : '無行星，健康功課主要在生活規律本身'}；月亮${western.moonSign}在第 ${moon?.house ?? '-'} 宮，情緒與身體的連動很直接——你累的時候通常先從心情或睡眠露出訊號。占星提醒的是節奏與習慣，身體不適請就醫檢查。`;
    actions = [
      '連續三天固定時間上床，月亮最需要規律的安全感。',
      '本週安排兩次溫和運動，重點是持續不是強度。',
      '把一件拖很久的健康檢查約起來，未知最耗能。',
    ];
  } else {
    focusBody = `你問今年運勢，占星先看木星與土星的落點：你的${planetText(western, '木星')}，第 ${jupiter?.house ?? '-'} 宮（${HOUSE_MEANING[jupiter?.house ?? 9]}）是你天生的擴張區，今年往這個領域投入通常事半功倍；${planetText(western, '土星')}則提醒你第 ${saturn?.house ?? '-'} 宮（${HOUSE_MEANING[saturn?.house ?? 10]}）需要耐心打地基。太陽${western.sunSign}、上升${western.risingSign}的你，今年的關鍵字是「在對的舞台上，用對的節奏」。`;
    actions = [
      `今年把一件重要的事放在木星第 ${jupiter?.house ?? 9} 宮的領域推進（${HOUSE_MEANING[jupiter?.house ?? 9]}）。`,
      '土星宮位的事不要急著求成，先把基礎打好，年底會感謝現在的自己。',
      '每季記錄一次「順利的證據」，運勢感來自看得見的累積。',
    ];
  }

  return {
    headline: `太陽${western.sunSign}・月亮${western.moonSign}・上升${western.risingSign}`,
    citations: [
      `太陽：${western.sunSign}第 ${sun?.house ?? '-'} 宮`,
      `月亮：${western.moonSign}第 ${moon?.house ?? '-'} 宮`,
      `上升：${western.risingSign}`,
      `天頂：${western.midheaven.sign}`,
      planetText(western, '金星'),
      planetText(western, '木星'),
    ],
    sections: [
      {
        title: '太陽月亮上升：你的三層人格',
        body: `太陽${western.sunSign}（第 ${sun?.house ?? '-'} 宮，${HOUSE_MEANING[sun?.house ?? 1]}）是你想成為的自己與生命力所在；月亮${western.moonSign}（第 ${moon?.house ?? '-'} 宮，${HOUSE_MEANING[moon?.house ?? 4]}）是你私底下的情緒需求與安全感來源；上升${western.risingSign}是別人第一眼看到的你。三者若同象系，你表裡一致、活得省力；若不同象系，你的人生功課就是學會在不同場合切換——這不是分裂，是配備齊全。`,
      },
      {
        title: '行星落宮：能量用在哪裡',
        body: `你的${planetText(western, '水星')}，溝通與思考帶著這個宮位的場景；${planetText(western, '金星')}決定你的喜好與吸引力；${planetText(western, '火星')}是你的行動與慾望節奏；${planetText(western, '木星')}是擴張與幸運區；${planetText(western, '土星')}是需要下苦功也最能成權威的地方。看行星落在哪一宮，就知道你的能量天生往哪個生活領域流。`,
      },
      ...(tightAspects.length > 0
        ? [
            {
              title: '關鍵相位：行星之間的對話',
              body: `你星盤裡最緊密的相位是${aspectText}。三分相與六分相是順流的天賦，用起來不費力；四分相與對分相是張力與功課，逼你長出別人沒有的能力；合相則是能量疊加的焦點。相位容許度越小，影響越明顯——這幾組就是你性格裡最有戲的部分。`,
            },
          ]
        : []),
    ],
    focusTitle: focusTitleOf(intent),
    focusBody,
    actions,
  };
}

// ============================================================
// 生命靈數
// ============================================================

const NUMBER_TRAIT: Record<number, string> = {
  1: '開創者，獨立、目標導向',
  2: '協調者，敏感、重關係',
  3: '表達者，創意、感染力強',
  4: '建造者，務實、重秩序',
  5: '探索者，自由、求變化',
  6: '照顧者，責任感、重家庭',
  7: '思考者，內省、重真相',
  8: '成就者，野心、重成果',
  9: '奉獻者，理想、重意義',
  11: '靈性啟發者，直覺極強（卓越數）',
  22: '大師建造者，夢想落地（卓越數）',
  33: '大師療癒者，無私奉獻（卓越數）',
};

export function buildNumerologyDeepReading(
  numerology: NumerologyChartData,
  intent: QuestionIntent | null,
): DeepReading {
  const destiny = numerology.destinyNumber;
  const activeLines = numerology.lines.filter((l) => l.active);
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
    (n) => (numerology.gridCounts[n] || 0) === 0,
  );
  const strongestEntry = Object.entries(numerology.gridCounts).sort(
    (a, b) => b[1] - a[1],
  )[0];

  const intentFocus: Record<QuestionIntent, { body: string; actions: string[] }> = {
    love: {
      body: `你問感情，靈數先看命運數${destiny}與 2 的能量：你是${NUMBER_TRAIT[destiny] || '獨特的靈魂'}，在關係裡的慣性也帶著這個數字。你的九宮格裡 2 出現 ${numerology.gridCounts[2] || 0} 次${(numerology.gridCounts[2] || 0) === 0 ? '——2 是傾聽與配合，缺 2 的人容易用自己的方式愛人，記得先問對方需要什麼' : '，代表你天生懂得配合與傾聽'}。生日數${numerology.birthdayNumber}是你表達愛意的方式，態度數${numerology.attitudeNumber}是別人感受到的你。`,
      actions: [
        '本週練習一次「先傾聽三分鐘再回應」，2 的能量就是這樣練出來的。',
        '對重要的人說一句具體的感謝，靈數 6 的照顧要被看見才會流動。',
        '寫下你在關係裡最需要的三件事，下次心動先對照。',
      ],
    },
    career: {
      body: `你問事業，靈數先看命運數${destiny}與 8、4 的能量：你是${NUMBER_TRAIT[destiny] || '獨特的靈魂'}，適合的工作型態要能承載這個數字。你的九宮格 8 出現 ${numerology.gridCounts[8] || 0} 次、4 出現 ${numerology.gridCounts[4] || 0} 次——8 主成果與野心、4 主秩序與執行${activeLines.length > 0 ? `；你還有「${activeLines.map((l) => l.name).join('、')}」連線加持` : ''}。事業選擇往你的強項數字靠，通常最省力。`,
      actions: [
        '把你最強的數字特質寫成一句自我介紹，本週用在一個正式場合。',
        '本週完成一件能被看見的成果，8 的能量需要證據。',
        '整理一次工作流程（4 的功課），秩序會替你省下大量心力。',
      ],
    },
    wealth: {
      body: `你問財運，靈數先看命運數${destiny}與 8、4：你是${NUMBER_TRAIT[destiny] || '獨特的靈魂'}，賺錢方式最好符合這個數字的天性。九宮格 8 出現 ${numerology.gridCounts[8] || 0} 次（成果與財務企圖）、4 出現 ${numerology.gridCounts[4] || 0} 次（紀律與累積）${missing.length > 0 ? `；你缺的數字是${missing.join('、')}，缺數往往就是財務上最容易漏的地方` : '，九宮齊全是少見的平衡'}。`,
      actions: [
        '設定自動儲蓄，先有庫（4）才聚財（8）。',
        '盤點收入來源，把時間往最有機會長大的一條傾斜。',
        missing.length > 0
          ? `針對缺數${missing[0]}做一件小事：${NUMBER_TRAIT[missing[0]]}的特質，刻意練習一次。`
          : '本週避免情緒消費，購物先放購物車 24 小時。',
      ],
    },
    health: {
      body: `你問健康，靈數看的是能量節奏：命運數${destiny}的你是${NUMBER_TRAIT[destiny] || '獨特的靈魂'}，累的時候通常先從這個數字的慣性露出訊號（例如過度用力或過度壓抑）。九宮格${missing.length > 0 ? `缺${missing.join('、')}，缺數的領域容易被你忽略，身體也一樣——越是不在意的地方越要定期檢查` : '九宮齊全，能量分布均衡，維持規律就是最好的保養'}。靈數提醒的是節奏，身體不適請就醫。`,
      actions: [
        '連續三天固定睡眠時間，節奏是靈數健康的第一課。',
        '本週安排兩次溫和活動，持續比強度重要。',
        '約一次久未做的健康檢查，把未知變已知。',
      ],
    },
    year: {
      body: `你問今年運勢，靈數先看命運數${destiny}的主軸：你是${NUMBER_TRAIT[destiny] || '獨特的靈魂'}，今年凡是能讓這個數字發揮的選擇，通常都比較順${activeLines.length > 0 ? `；你的「${activeLines.map((l) => l.name).join('、')}」連線是今年可以主動啟動的天賦` : ''}。生日數${numerology.birthdayNumber}是你的天賦工具，態度數${numerology.attitudeNumber}是今年別人眼中的你——把三個數字對齊，今年就順了。`,
      actions: [
        `今年的關鍵字扣住命運數${destiny}：${NUMBER_TRAIT[destiny] || ''}，重大選擇先問「這符合我的數字嗎？」`,
        activeLines.length > 0
          ? `主動用一次你的「${activeLines[0].name}」天賦，連線不用會生鏽。`
          : '把生日數的天賦用在一個新場合，工具要用才靈。',
        '每季記錄一次順利的證據，運勢感來自累積。',
      ],
    },
  };

  return {
    headline: `命運數 ${destiny}・${NUMBER_TRAIT[destiny] || '獨特靈魂'}`,
    citations: [
      `命運數：${destiny}`,
      `生日數：${numerology.birthdayNumber}`,
      `態度數：${numerology.attitudeNumber}`,
      ...(activeLines.length > 0
        ? activeLines.map((l) => `連線：${l.name}`)
        : ['九宮格無完整連線']),
      ...(missing.length > 0 ? [`缺數：${missing.join('、')}`] : ['九宮齊全']),
    ],
    sections: [
      {
        title: '命運數：你的人生主軸',
        body: `你的命運數是 ${destiny}——${NUMBER_TRAIT[destiny] || '獨特的靈魂'}。命運數由出生年月日全部加總而來，是你這一生最核心的課題與天賦：順著它走，事情常常事半功倍；逆著它硬撐，就會覺得處處卡關。生日數${numerology.birthdayNumber}是你天生帶著的工具，態度數${numerology.attitudeNumber}是別人第一眼感受到的你，三個數字一起看，就是完整的你。`,
      },
      {
        title: '九宮格與連線：你的能量地圖',
        body: `${
          activeLines.length > 0
            ? `你的九宮格有 ${activeLines.length} 條連線：${activeLines.map((l) => `「${l.name}」——${l.description}`).join('；')}連線代表該領域的能量是連通的，用起來特別順。`
            : '你的九宮格沒有完整連線，代表能量分布較分散、彈性大，不被單一天賦綁住，反而適合多方嘗試後再聚焦。'
        }${strongestEntry && strongestEntry[1] > 0 ? `出現最多次的是數字 ${strongestEntry[0]}（${strongestEntry[1]} 次），那是你最強烈的特質，用過頭時也要留意失衡。` : ''}${missing.length > 0 ? `缺的數字是${missing.join('、')}，缺數不是缺陷，而是這一生刻意要學的功課，學會了反而成為你的獨特優勢。` : '九個數字齊全是少見的平衡盤，各領域都有基本配備。'}`,
      },
    ],
    focusTitle: focusTitleOf(intent),
    focusBody: intent
      ? intentFocus[intent].body
      : `你的命運數是 ${destiny}，生日數${numerology.birthdayNumber}、態度數${numerology.attitudeNumber}。${NO_INTENT_HINT}`,
    actions: intent
      ? intentFocus[intent].actions
      : [
          '先選一個你最想問的問題（上方按鈕），這一段會換成那個領域的專屬解讀。',
          `記住你的命運數是 ${destiny}，下次做選擇時問自己：這符合${destiny}號人的天性嗎？`,
          missing.length > 0
            ? `針對缺數${missing[0]}刻意練習一次：${NUMBER_TRAIT[missing[0]]}。`
            : '把你的強項數字用在一個新場合，看看會發生什麼。',
        ],
  };
}

// ============================================================
// 塔羅（抽到的牌＋正逆位＋所問問題）
// ============================================================

export interface DrawnTarotCard {
  card: TarotCard;
  isReversed: boolean;
  positionLabel: string;
}

const TAROT_INTENT_FRAME: Record<QuestionIntent, string> = {
  love: '把這組牌放進感情的脈絡看：牌面說的不是對方會不會回來，而是你在這段關係裡的狀態與下一步。',
  career: '把這組牌放進事業的脈絡看：重點不是升遷預言，而是你現在的策略盲點與突破口。',
  wealth: '把這組牌放進財運的脈絡看：牌面提醒的是你的金錢慣性——先看懂慣性，財運才會轉。',
  health: '把這組牌放進身心的脈絡看：它反映的是你的能量狀態與壓力來源，身體不適仍請就醫。',
  year: '把這組牌放進今年的脈絡看：它描繪的是今年的主題與節奏，不是命定的劇本。',
};

export function buildTarotDeepReading(
  drawn: DrawnTarotCard[],
  intent: QuestionIntent | null,
): DeepReading | null {
  if (drawn.length === 0) return null;
  const reversedCount = drawn.filter((d) => d.isReversed).length;
  const elements = drawn.map((d) => d.card.element);
  const cardListText = drawn
    .map(
      (d) =>
        `${d.positionLabel}「${d.card.name}」${d.isReversed ? '逆位' : '正位'}`,
    )
    .join('、');

  const sections: DeepReadingSection[] = drawn.map((d) => {
    const side = d.isReversed ? d.card.reversed : d.card.upright;
    return {
      title: `${d.positionLabel}：${d.card.name}（${d.isReversed ? '逆位' : '正位'}）・${side.title}`,
      body: `關鍵字：${side.keywords.join('、')}。${side.energyMirror}盲點提醒：${side.blindSpot}`,
    };
  });

  if (drawn.length > 1) {
    sections.push({
      title: '牌陣整體：故事怎麼連起來',
      body: `這組牌是${cardListText}。${reversedCount === 0 ? '全數正位，能量流動順暢，重點是把握時機主動推進。' : reversedCount === drawn.length ? '全數逆位，代表能量向內收斂——這段時間適合整理與沉澱，不宜硬衝。' : `其中 ${reversedCount} 張逆位，逆位不是壞牌，而是該領域的能量需要先向內調整再向外發展。`}元素分布以${elements.join('、')}為主，${elements.includes('火') ? '火元素帶來行動力' : ''}${elements.includes('水') ? '水元素帶來感受力' : ''}${elements.includes('風') ? '風元素帶來思考與溝通' : ''}${elements.includes('土') ? '土元素帶來落實與耐心' : ''}——缺哪個元素，就是這段時間要刻意補的面向。`,
    });
  }

  const mainCard = drawn[drawn.length - 1];
  const mainSide = mainCard.isReversed ? mainCard.card.reversed : mainCard.card.upright;

  return {
    headline: cardListText,
    citations: drawn.map(
      (d) => `${d.card.name}${d.isReversed ? '逆位' : '正位'}・${d.card.element}元素`,
    ),
    sections,
    focusTitle: focusTitleOf(intent),
    focusBody: intent
      ? `${TAROT_INTENT_FRAME[intent]}你問的是「${QUESTION_INTENT_LABELS[intent]}」，這組牌裡最關鍵的是${mainCard.positionLabel}的「${mainCard.card.name}」${mainCard.isReversed ? '逆位' : '正位'}——${mainSide.title}。把它當作${QUESTION_INTENT_LABELS[intent]}這件事的鏡子：${mainSide.energyMirror}`
      : `你抽到的是${cardListText}。${NO_INTENT_HINT}`,
    actions: [
      mainSide.actionAdvice,
      intent
        ? `把「${mainCard.card.name}」的關鍵字（${mainSide.keywords.slice(0, 2).join('、')}）寫在手機桌布或便利貼上，本週在${QUESTION_INTENT_LABELS[intent]}的決定上提醒自己。`
        : `把「${mainCard.card.name}」的關鍵字（${mainSide.keywords.slice(0, 2).join('、')}）記下來，本週觀察它在生活中怎麼出現。`,
      '三天後回頭看這組牌，記錄哪一句話真的應驗在生活裡——塔羅的準度來自對照與反思。',
    ],
  };
}

// ============================================================
// 四合一深層解盤（InterpretationView）用：依問題的重點卡
// 只引用該元件已拿到的摘要 props，不新增資料來源、不動付費牆。
// ============================================================

export function buildIntentFocusSummary(params: {
  intent: QuestionIntent | null;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  dayMaster: string;
  mingMajorStar: string;
  destinyNumber: number;
}): { title: string; body: string; actions: string[] } {
  const { intent, sunSign, moonSign, risingSign, dayMaster, mingMajorStar, destinyNumber } =
    params;
  const base = `你的盤：太陽${sunSign}、月亮${moonSign}、上升${risingSign}，紫微命宮主星${mingMajorStar}，八字${dayMaster}日主，命運數 ${destinyNumber}。`;

  if (!intent) {
    return {
      title: '先選一個你最想問的問題',
      body: `${base}點上方「感情／事業／財運／健康／今年運勢」，這張卡會換成那個問題的專屬重點與行動建議，下面的維度報告也會更有方向地看。`,
      actions: ['選一個問題，讓解讀先回答你最在意的事。'],
    };
  }

  const map: Record<QuestionIntent, { body: string; actions: string[] }> = {
    love: {
      body: `${base}你問感情，先看三個地方：紫微夫妻宮的星曜（關係模式）、占星金星與月亮${moonSign}（你被什麼吸引、需要什麼安全感）、八字配偶星。命宮主星${mingMajorStar}是你愛人的底色，命運數 ${destinyNumber} 是你在關係裡的慣性——先看懂自己的模式，遇見誰都會比較順。`,
      actions: [
        '本週主動創造一個見面或聯繫的場合，緣分需要場景引動。',
        `寫下月亮${moonSign}的你真正需要的安全感長什麼樣，下次用它篩選而不是用條件。`,
        '對重要的人表達一次具體感謝，讓好感流動。',
      ],
    },
    career: {
      body: `${base}你問事業，先看紫微官祿宮（舞台）、八字官殺與印星（責任與貴人）、占星天頂與太陽${sunSign}的落宮（發光主場）。${dayMaster}日主的你做事有自己的材質，命運數 ${destinyNumber} 決定你適合的工作型態——選對舞台，比加倍努力更重要。`,
      actions: [
        '把最近一項成果整理成一頁紙，本週讓對的人看見。',
        '主動接一件有挑戰但做得到的事，貴人多半在做事時出現。',
        '更新自我介紹，用命宮主星的特質描述你的專業定位。',
      ],
    },
    wealth: {
      body: `${base}你問財運，先看紫微財帛宮（賺錢模式）、八字財星（正財／偏財）、占星第 2 宮與木星（機會領域）。命運數 ${destinyNumber} 影響你的金錢慣性，${dayMaster}日主決定你守財的方式——先分清「投資自己」與「安慰自己」，財運就先贏一半。`,
      actions: [
        '盤點固定支出，砍一個用不到的訂閱。',
        '設定自動儲蓄，先有庫才聚財。',
        '本週購物先放購物車 24 小時，避免情緒消費漏財。',
      ],
    },
    health: {
      body: `${base}你問健康，先看紫微疾厄宮（先天體質功課）、八字五行最弱處（調候重點）、占星第 6 宮與月亮${moonSign}（情緒與身體的連動）。命盤提醒的是生活節奏與習慣，身體不適請就醫檢查，不要用解盤代替醫療。`,
      actions: [
        '連續三天固定時間上床，先把睡眠節奏拉回來。',
        '本週兩次溫和活動，持續比強度重要。',
        '約一次久未做的健康檢查。',
      ],
    },
    year: {
      body: `${base}你問今年運勢，先看命宮主星${mingMajorStar}的年度節奏、八字五行調候（今年補什麼最順）、占星木星的擴張領域。命運數 ${destinyNumber} 是你的主軸，今年凡是能讓主軸發揮的選擇通常比較順；維度三的流年時間線會再給你逐年的細節。`,
      actions: [
        '把年度目標縮成一件最重要的事，其餘排隊。',
        '每季給自己一個小里程碑並記錄下來。',
        '多走出熟悉圈子一次，新機會多半在陌生場合。',
      ],
    },
  };

  return {
    title: INTENT_FOCUS_TITLE[intent],
    body: map[intent].body,
    actions: map[intent].actions,
  };
}
