/**
 * 許願牆 lib（lib/wishingWall.ts）— 本機版
 * 使用者自己的願望只存在裝置的 localStorage，不上傳；
 * 種子願望是示範內容（UI 會明確標示「示範願望」），不是真實使用者即時發文。
 * 未來若要做共享版，需要後端儲存 + 審核機制，屆時再接 API。
 */

export const WISH_CATEGORIES = ['感情', '事業', '財運', '健康', '學業', '生活'] as const;
export type WishCategory = (typeof WISH_CATEGORIES)[number];

export const CATEGORY_EMOJI: Record<WishCategory, string> = {
  感情: '💕',
  事業: '💼',
  財運: '💰',
  健康: '🌿',
  學業: '📚',
  生活: '🌈',
};

export interface Wish {
  id: string;
  nickname: string;
  content: string;
  category: WishCategory;
  /** 是否已還願 */
  fulfilled: boolean;
  createdAt: number;
  /** 示範種子願望（非真實使用者發文） */
  seed?: boolean;
}

/** 示範願望：讓牆面不空，UI 必須標示為示範，不可假裝即時發文 */
export const SEED_WISHES: Wish[] = [
  { id: 'seed-1', nickname: '示範・小星星', content: '希望今年能和喜歡的人一起去看海，把想說的話好好說出口。', category: '感情', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-2', nickname: '示範・阿葵', content: '希望新工作順利上手，遇到願意教我的好主管。', category: '事業', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-3', nickname: '示範・存錢筒', content: '希望今年存到第一桶緊急預備金，不再月底吃土。', category: '財運', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-4', nickname: '示範・早睡君', content: '希望能每天十二點前睡覺，皮膚和心情都變好。', category: '健康', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-5', nickname: '示範・考生加油', content: '希望考試一次通過，考完去吃一頓好吃的慶祝。', category: '學業', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-6', nickname: '示範・貓奴', content: '希望家裡的貓健健康康，陪我很多很多年。', category: '生活', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-7', nickname: '示範・小太陽', content: '希望爸媽身體健康，有空多陪他們吃飯聊天。', category: '健康', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-8', nickname: '示範・創作者', content: '希望自己的作品被更多人看見，接到喜歡的合作案。', category: '事業', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-9', nickname: '示範・月亮', content: '希望和好朋友的誤會解開，回到以前無話不談的樣子。', category: '感情', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-10', nickname: '示範・小資女', content: '希望副業收入穩定成長，早日達成財務小自由。', category: '財運', fulfilled: false, createdAt: 0, seed: true },
  { id: 'seed-11', nickname: '示範・畢業生', content: '希望論文順利完成，口試那天不要太緊張。', category: '學業', fulfilled: true, createdAt: 0, seed: true },
  { id: 'seed-12', nickname: '示範・旅行者', content: '希望今年能去一趟期待很久的旅行，好好放空充電。', category: '生活', fulfilled: false, createdAt: 0, seed: true },
];

const STORAGE_KEY = 'omni-wishing-wall-v1';
const BLESSING_KEY = 'omni-wishing-wall-blessings-v1';

function isValidWish(value: unknown): value is Wish {
  if (typeof value !== 'object' || value === null) return false;
  const w = value as Record<string, unknown>;
  return (
    typeof w.id === 'string' &&
    typeof w.content === 'string' &&
    typeof w.category === 'string' &&
    (WISH_CATEGORIES as readonly string[]).includes(w.category)
  );
}

/** 讀取自己許的願望（新到舊）；異常回傳空陣列 */
export function loadMyWishes(): Wish[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidWish)
      .map((w) => ({
        id: w.id,
        nickname: typeof w.nickname === 'string' ? w.nickname : '',
        content: w.content,
        category: w.category,
        fulfilled: w.fulfilled === true,
        createdAt: typeof w.createdAt === 'number' ? w.createdAt : 0,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export function saveMyWishes(wishes: Wish[]): boolean {
  try {
    if (typeof window === 'undefined') return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    return true;
  } catch {
    return false;
  }
}

/** 本機祝福紀錄：wishId -> 已送祝福（只記在自己裝置，不代表真實人氣） */
export function loadBlessings(): Record<string, boolean> {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(BLESSING_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === true) out[k] = true;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveBlessings(blessings: Record<string, boolean>): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(BLESSING_KEY, JSON.stringify(blessings));
  } catch {
    // 儲存失敗不影響使用
  }
}

const AD_KEYWORDS = [
  '加賴', '加line', 'line id', '賴id', '私訊我', '穩賺', '保證獲利', '投資群',
  '帶你賺', '日賺', '月入', '博弈', '娛樂城', '下注', '減肥藥', '壯陽',
  '代購廣告', '限時優惠', '免費領取', '點擊連結', 'http://', 'https://', 'www.',
];

/**
 * 基本內容過濾：擋聯絡方式（電話／Email／LINE ID 樣式）、廣告關鍵字、過長內容。
 * 回傳錯誤訊息字串，null 表示通過。
 */
export function validateWish(nickname: string, content: string): string | null {
  const nick = nickname.trim();
  const text = content.trim();
  if (text.length < 4) return '願望至少寫 4 個字，把心願說完整一點吧。';
  if (text.length > 120) return '願望太長了（上限 120 字），精簡成一句最想實現的話。';
  if (nick.length > 12) return '暱稱上限 12 個字喔。';

  const combined = `${nick} ${text}`;
  const lower = combined.toLowerCase();

  // Email
  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(combined)) {
    return '為了你的安全，願望裡不要放 Email 喔。';
  }
  // 台灣手機（09 開頭，容忍空格/連字號）與市話樣式
  const digitsOnly = combined.replace(/[\s-]/g, '');
  if (/09\d{8}/.test(digitsOnly) || /0[2-8]\d{7,8}/.test(digitsOnly)) {
    return '為了你的安全，願望裡不要放電話號碼喔。';
  }
  // LINE ID 樣式：@開頭帳號、line: xxx
  if (/@[a-z0-9._-]{3,}/i.test(combined) || /line\s*[:：]/i.test(lower)) {
    return '為了你的安全，願望裡不要放 LINE ID 或社群帳號喔。';
  }
  // 連續數字過長（疑似聯絡方式變體）
  if (/\d{8,}/.test(digitsOnly)) {
    return '願望裡好像有一串數字，為了安全請拿掉再許願。';
  }
  for (const kw of AD_KEYWORDS) {
    if (lower.includes(kw)) {
      return '許願牆不接受廣告或招攬內容，把版面留給真心願吧。';
    }
  }
  return null;
}
