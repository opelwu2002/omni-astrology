/**
 * 風水方位（八宅命卦）運算 lib（lib/fengshui.ts）
 * 純前端運算：出生年 + 性別 → 命卦（東四命／西四命）→ 八方遊年吉凶。
 * 傳統民俗參考，僅供娛樂與居家佈置靈感，不作重大決策依據。
 */

export type Gender = 'male' | 'female';

export type DirectionKey =
  | 'north'
  | 'northeast'
  | 'east'
  | 'southeast'
  | 'south'
  | 'southwest'
  | 'west'
  | 'northwest';

export interface DirectionInfo {
  key: DirectionKey;
  label: string; // 北、東北…
  trigram: string; // 坎、艮…
  element: string; // 水、土…
  /** 羅盤角度：0 = 正北，順時針 */
  angle: number;
}

/** 八方位（順時針自正北起） */
export const DIRECTIONS: DirectionInfo[] = [
  { key: 'north', label: '北', trigram: '坎', element: '水', angle: 0 },
  { key: 'northeast', label: '東北', trigram: '艮', element: '土', angle: 45 },
  { key: 'east', label: '東', trigram: '震', element: '木', angle: 90 },
  { key: 'southeast', label: '東南', trigram: '巽', element: '木', angle: 135 },
  { key: 'south', label: '南', trigram: '離', element: '火', angle: 180 },
  { key: 'southwest', label: '西南', trigram: '坤', element: '土', angle: 225 },
  { key: 'west', label: '西', trigram: '兌', element: '金', angle: 270 },
  { key: 'northwest', label: '西北', trigram: '乾', element: '金', angle: 315 },
];

export type StarName =
  | '生氣'
  | '天醫'
  | '延年'
  | '伏位'
  | '禍害'
  | '六煞'
  | '五鬼'
  | '絕命';

export interface StarInfo {
  name: StarName;
  auspicious: boolean;
  /** 一句話主題 */
  theme: string;
  /** 說明 */
  description: string;
  /** 佈置建議（床位／書桌／大門／財位） */
  layout: {
    bed: string;
    desk: string;
    door: string;
    wealth: string;
  };
}

export const STAR_INFO: Record<StarName, StarInfo> = {
  生氣: {
    name: '生氣',
    auspicious: true,
    theme: '活力與財運・最旺的吉方',
    description:
      '八宅第一吉方，主生機、事業衝勁與財運機會。適合把每天最常待、最想衝刺的位置放在這裡，讓好能量陪你開工。',
    layout: {
      bed: '床頭朝此方有助提振精神，但能量較旺、淺眠者可改選天醫方。',
      desk: '書桌／工作桌首選：面向或背靠此方，專注力與貴人運都加分。',
      door: '大門、房門朝此方很加分，進門迎生氣，家裡比較有活力。',
      wealth: '財位首選：放存錢筒、綠色植栽或暖黃小燈，保持明亮整潔。',
    },
  },
  天醫: {
    name: '天醫',
    auspicious: true,
    theme: '健康與療癒・安睡吉方',
    description:
      '主健康、修復與貴人相助，是最適合休息養身的方位。身體累、心也累的時候，讓臥室靠近這個方向。',
    layout: {
      bed: '床位首選：床頭朝此方，睡眠品質與身體修復感通常較好。',
      desk: '適合需要耐心與細心的工作，如寫作、研究、照護相關事務。',
      door: '大門朝此方主家人健康平安，是很穩妥的選擇。',
      wealth: '可放健康相關小物或淨水杯，財運屬細水長流型，不求暴衝。',
    },
  },
  延年: {
    name: '延年',
    auspicious: true,
    theme: '感情與人際・和氣吉方',
    description:
      '主感情和諧、人際圓融與長久穩定。想改善伴侶關係、親子溝通或團隊氣氛，這個方位是你的好朋友。',
    layout: {
      bed: '雙人床床頭朝此方，傳統上認為有助感情和睦、少吵架。',
      desk: '適合需要溝通協調的工作：業務、客服、會議桌放這邊氣氛較融洽。',
      door: '大門朝此方主人緣好、客人來了也舒服。',
      wealth: '可放成對小物（如一對水晶、一對小燈），象徵和合生財。',
    },
  },
  伏位: {
    name: '伏位',
    auspicious: true,
    theme: '安定與守成・本命方位',
    description:
      '你的本命卦方位，主安定、守成與內心踏實。不是最衝的吉方，卻是最「像自己」的角落，適合沉澱與專注。',
    layout: {
      bed: '床頭朝此方睡得安穩，適合求穩、怕變動的時期。',
      desk: '適合需要長時間專注、累積實力的工作，如讀書備考。',
      door: '大門朝此方生活安定，變動較少、守得住財。',
      wealth: '適合放保險箱、重要文件，守財重於求財。',
    },
  },
  禍害: {
    name: '禍害',
    auspicious: false,
    theme: '口舌是非・宜靜不宜動',
    description:
      '主口舌、爭執與小病痛，是凶方中相對輕微的一個。重要位置避開它，把它留給儲藏或不常待的角落即可，不必緊張。',
    layout: {
      bed: '床頭盡量避開此方，免得睡不安穩、容易做夢。',
      desk: '書桌避開此方，減少工作上的口舌與誤會。',
      door: '大門若朝此方，可在玄關放地墊、保持整潔明亮來緩和。',
      wealth: '不適合放財位小物；可放收納櫃，靜靜壓住就好。',
    },
  },
  六煞: {
    name: '六煞',
    auspicious: false,
    theme: '桃花與情緒・宜收不宜放',
    description:
      '主感情糾葛、情緒起伏與人際是非。避開臥室與書桌，把這個方位留給浴室、儲藏室等「用完就走」的地方。',
    layout: {
      bed: '床頭避開此方，傳統上認為可減少感情煩惱與情緒波動。',
      desk: '書桌避開此方，免得專注力被雜事與人際牽著走。',
      door: '大門朝此方時，玄關宜簡潔，避免放太多裝飾招攬是非。',
      wealth: '不適合當財位；放清潔用品、收納箱都很合適。',
    },
  },
  五鬼: {
    name: '五鬼',
    auspicious: false,
    theme: '變動與破財・宜壓不宜衝',
    description:
      '主變動、破財與意外小插曲。聽起來嚇人，但處理原則很簡單：重要家具避開、保持整潔明亮、不要堆雜物與尖銳物品。',
    layout: {
      bed: '床頭務必避開此方，睡眠與精神狀態較不受干擾。',
      desk: '書桌避開此方，減少工作上的突發狀況與破財漏財。',
      door: '大門朝此方時，門口保持明亮、鞋櫃整齊，可緩和變動感。',
      wealth: '千萬別把財位放這裡；適合放重一點的收納櫃「壓住」它。',
    },
  },
  絕命: {
    name: '絕命',
    auspicious: false,
    theme: '最需避開的方位・宜空宜靜',
    description:
      '八宅中最需避開的方位，主健康與重大阻礙。原則一樣：床、桌、門都避開，把它留給浴室、儲藏或少用的角落，保持乾淨通風就好。',
    layout: {
      bed: '床頭絕對避開此方，這是八宅佈置的第一原則。',
      desk: '書桌與辦公座位避開此方，重要決策不要在這裡做。',
      door: '大門若朝此方，可用屏風、地墊與明亮燈光做緩衝。',
      wealth: '不適合財位；空著、放收納或當浴室都很理想。',
    },
  },
};

export interface MingGua {
  /** 卦數 1-9（5 已寄宮，不會出現） */
  number: number;
  trigram: string;
  direction: DirectionKey;
  directionLabel: string;
  element: string;
  group: '東四命' | '西四命';
  /** 八方 → 遊年星 */
  starsByDirection: Record<DirectionKey, StarName>;
  personality: string;
}

type StarMap = Record<DirectionKey, StarName>;

function starMap(
  north: StarName,
  northeast: StarName,
  east: StarName,
  southeast: StarName,
  south: StarName,
  southwest: StarName,
  west: StarName,
  northwest: StarName,
): StarMap {
  return { north, northeast, east, southeast, south, southwest, west, northwest };
}

/**
 * 八宅遊年表（伏位 = 本命卦方位）
 * 東四命：坎、離、震、巽；西四命：乾、兌、艮、坤
 */
const MING_GUA_TABLE: Record<number, MingGua> = {
  1: {
    number: 1, trigram: '坎', direction: 'north', directionLabel: '北', element: '水',
    group: '東四命',
    // 生氣東南、天醫東、延年南、伏位北、禍害西、六煞西北、五鬼東北、絕命西南
    starsByDirection: starMap('伏位', '五鬼', '天醫', '生氣', '延年', '絕命', '禍害', '六煞'),
    personality: '像水一樣柔軟又聰明，適應力強、感受力細膩，適合需要智慧與彈性的生活節奏。',
  },
  2: {
    number: 2, trigram: '坤', direction: 'southwest', directionLabel: '西南', element: '土',
    group: '西四命',
    // 生氣東北、天醫西、延年西北、伏位西南、禍害東、六煞東南、五鬼北、絕命南
    starsByDirection: starMap('五鬼', '生氣', '禍害', '六煞', '絕命', '伏位', '天醫', '延年'),
    personality: '像大地一樣溫厚包容，重視安全感與照顧身邊的人，家對你來說是最重要的充電站。',
  },
  3: {
    number: 3, trigram: '震', direction: 'east', directionLabel: '東', element: '木',
    group: '東四命',
    // 生氣南、天醫北、延年東南、伏位東、禍害西南、六煞東北、五鬼西北、絕命西
    starsByDirection: starMap('天醫', '六煞', '伏位', '延年', '生氣', '禍害', '絕命', '五鬼'),
    personality: '像春雷一樣有行動力，想到就做、不喜歡拖泥帶水，適合充滿朝氣與光線的空間。',
  },
  4: {
    number: 4, trigram: '巽', direction: 'southeast', directionLabel: '東南', element: '木',
    group: '東四命',
    // 生氣北、天醫南、延年東、伏位東南、禍害東北、六煞西南、五鬼西、絕命西北
    starsByDirection: starMap('生氣', '禍害', '延年', '伏位', '天醫', '六煞', '五鬼', '絕命'),
    personality: '像微風一樣細膩靈活，善於溝通與累積人脈，喜歡有綠意、有流動感的居家氛圍。',
  },
  6: {
    number: 6, trigram: '乾', direction: 'northwest', directionLabel: '西北', element: '金',
    group: '西四命',
    // 生氣西、天醫東北、延年西南、伏位西北、禍害南、六煞北、五鬼東、絕命東南
    starsByDirection: starMap('六煞', '天醫', '五鬼', '絕命', '禍害', '延年', '生氣', '伏位'),
    personality: '像天空一樣有格局與責任感，天生帶點領導氣場，適合明亮大器、井然有序的空間。',
  },
  7: {
    number: 7, trigram: '兌', direction: 'west', directionLabel: '西', element: '金',
    group: '西四命',
    // 生氣西北、天醫西南、延年東北、伏位西、禍害北、六煞南、五鬼東南、絕命東
    starsByDirection: starMap('禍害', '延年', '絕命', '五鬼', '六煞', '天醫', '伏位', '生氣'),
    personality: '像湖泊一樣開朗愛笑，口才好、朋友多，適合溫馨熱鬧、常有笑聲的家。',
  },
  8: {
    number: 8, trigram: '艮', direction: 'northeast', directionLabel: '東北', element: '土',
    group: '西四命',
    // 生氣西南、天醫西北、延年西、伏位東北、禍害東南、六煞東、五鬼南、絕命北
    starsByDirection: starMap('絕命', '伏位', '六煞', '禍害', '五鬼', '生氣', '延年', '天醫'),
    personality: '像山一樣沉穩可靠，做事一步一腳印，喜歡安靜、有質感、能好好沉澱的角落。',
  },
  9: {
    number: 9, trigram: '離', direction: 'south', directionLabel: '南', element: '火',
    group: '東四命',
    // 生氣東、天醫東南、延年北、伏位南、禍害西北、六煞西、五鬼西南、絕命東北
    starsByDirection: starMap('延年', '絕命', '生氣', '天醫', '伏位', '五鬼', '六煞', '禍害'),
    personality: '像火焰一樣熱情耀眼，表達力強、重視美感，適合陽光充足、色彩溫暖的空間。',
  },
};

/** 將數字各位數相加至個位數（數根，0 視為 9 的傳統處理：年份不會出現 0 的數根） */
function digitRoot(year: number): number {
  let n = Math.abs(year);
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((sum, ch) => sum + Number(ch), 0);
  }
  return n === 0 ? 9 : n;
}

/**
 * 八宅命卦公式（男女不同、世紀不同）：
 * - 1900–1999 男：10 − 數根；女：數根 + 5（>9 減 9）
 * - 2000–2099 男：9 − 數根；女：數根 + 6（>9 減 9）
 * - 結果為 5 時寄宮：男寄坤（2）、女寄艮（8）
 */
export function calcMingGua(birthYear: number, gender: Gender): MingGua | null {
  if (!Number.isInteger(birthYear) || birthYear < 1900 || birthYear > 2099) return null;
  const root = digitRoot(birthYear);
  let num: number;
  if (birthYear < 2000) {
    num = gender === 'male' ? 10 - root : root + 5;
  } else {
    num = gender === 'male' ? 9 - root : root + 6;
  }
  if (num > 9) num -= 9;
  if (num === 5) num = gender === 'male' ? 2 : 8;
  return MING_GUA_TABLE[num] ?? null;
}

/** 依吉凶排序的八方清單（吉方在前） */
export function sortedDirections(gua: MingGua): { dir: DirectionInfo; star: StarInfo }[] {
  const order: StarName[] = ['生氣', '天醫', '延年', '伏位', '禍害', '六煞', '五鬼', '絕命'];
  return DIRECTIONS.map((dir) => ({
    dir,
    star: STAR_INFO[gua.starsByDirection[dir.key]],
  })).sort((a, b) => order.indexOf(a.star.name) - order.indexOf(b.star.name));
}
