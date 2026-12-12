/**
 * 每日運勢引擎（lib/dailyFortune.ts）
 *
 * - 依「生日＋日期」種子產生個人化每日運勢：同一人同一天結果固定、
 *   隔天不同；不同生日同一天也不同。純前端確定性運算，無 API。
 * - 本週三件小事依「生日＋週種子」產生，勾選狀態由頁面存 localStorage。
 * - 節氣／農曆用既有 lunar-javascript；月相以農曆日推算月齡近似
 *   （朔約在農曆初一），不新增套件。
 */
import { Solar } from 'lunar-javascript';

export interface DailyFortune {
  dateKey: string; // YYYY-MM-DD（本地日期）
  overall: number;
  love: number;
  career: number;
  wealth: number;
  health: number;
  luckyColor: { name: string; hex: string };
  luckyNumber: number;
  quote: string;
  suitable: string[]; // 宜
  avoid: string[]; // 忌
  keyword: string;
}

export interface WeeklyTask {
  id: string;
  title: string;
  hint: string;
}

export interface CalendarInfo {
  lunarLabel: string; // 例：丙午年 冬月初五
  currentJieQi: string; // 目前所處節氣（上一個節氣）
  currentJieQiDate: string;
  nextJieQi: string;
  nextJieQiDate: string;
  daysToNextJieQi: number;
  moonPhaseName: string; // 新月／眉月／上弦月／盈凸月／滿月／虧凸月／下弦月／殘月
  moonAge: number; // 月齡（天，近似）
  moonIllumination: number; // 亮面比例 0~100（近似）
  moonHint: string;
}

/** FNV-1a 字串雜湊 → 32-bit 種子 */
function hashSeed(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32 確定性亂數產生器 */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, pool: readonly T[]): T {
  return pool[Math.floor(rand() * pool.length) % pool.length];
}

function pickMany<T>(rand: () => number, pool: readonly T[], count: number): T[] {
  const copy = [...pool];
  const result: T[] = [];
  while (result.length < count && copy.length > 0) {
    const idx = Math.floor(rand() * copy.length) % copy.length;
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

/** 本地日期鍵 YYYY-MM-DD */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const LUCKY_COLORS: { name: string; hex: string }[] = [
  { name: '櫻花粉', hex: '#f9a8d4' },
  { name: '薰衣草紫', hex: '#c4b5fd' },
  { name: '奶油黃', hex: '#fde68a' },
  { name: '薄荷綠', hex: '#6ee7b7' },
  { name: '天空藍', hex: '#7dd3fc' },
  { name: '蜜桃橘', hex: '#fdba74' },
  { name: '玫瑰紅', hex: '#fda4af' },
  { name: '珍珠白', hex: '#f8fafc' },
  { name: '葡萄紫', hex: '#a78bfa' },
  { name: '湖水綠', hex: '#5eead4' },
  { name: '香檳金', hex: '#fcd34d' },
  { name: '霧霾藍', hex: '#93c5fd' },
];

const DAILY_QUOTES: string[] = [
  '今天的你，不需要很厲害才開始，開始了就會慢慢厲害。',
  '把注意力放在能控制的小事上，運氣會自己靠過來。',
  '溫柔不是軟弱，是知道自己要什麼之後的從容。',
  '慢一點沒關係，方向對了，每一步都算數。',
  '今天適合把心裡的話，輕輕說給重要的人聽。',
  '你比自己以為的更有力量，先相信，再行動。',
  '留一點空白給自己，好運需要空間停靠。',
  '完成比完美重要，先交出一版再說。',
  '對自己好一點，今天的標準是「有進展」就好。',
  '好奇心是你今天的幸運符，去試一件沒試過的小事。',
  '放下比較，你的節奏就是最好的節奏。',
  '今天的貴人，可能就是主動開口的你自己。',
  '把煩惱寫下來，寫完它就變小了。',
  '身體是運勢的容器，今天先照顧好它。',
  '小小的善意會繞一圈回來，今天先送出去一份。',
  '不要用昨天的失誤，懲罰今天的自己。',
];

const DAILY_KEYWORDS: string[] = [
  '綻放', '沉澱', '連結', '突破', '滋養', '聚焦',
  '流動', '閃耀', '安定', '探索', '收穫', '療癒',
];

const SUITABLE_POOL: string[] = [
  '主動聯繫想念的人', '整理桌面與錢包', '運動流汗', '學習新技能',
  '約朋友吃飯', '寫下本週目標', '早睡養氣', '嘗試新造型',
  '處理拖延已久的小事', '出門曬太陽', '表達感謝', '規劃旅行',
  '投資自己（課程／書）', '斷捨離一件物品', '冥想放空十分鐘',
];

const AVOID_POOL: string[] = [
  '衝動購物', '熬夜滑手機', '與人爭辯對錯', '借錢給不熟的人',
  '空腹喝咖啡', '把情緒發洩在訊息裡', '臨時改變重大計畫', '忽略身體訊號',
  '比較自己與別人', '答應做不到的事', '久坐不動一整天', '在疲累時做重大決定',
];

const WEEKLY_TASK_POOL: { title: string; hint: string }[] = [
  { title: '傳一則感謝訊息給重要的人', hint: '具體說出他幫過你的小事，好感會流動起來。' },
  { title: '整理一個小角落（抽屜／桌面／包包）', hint: '空間清爽，心也會跟著清爽，財氣有地方停。' },
  { title: '運動三次，每次 20 分鐘', hint: '散步、伸展都算，持續比強度重要。' },
  { title: '讀完一本書的一個章節', hint: '或聽一集有收穫的 Podcast，餵養大腦。' },
  { title: '存一筆小額到儲蓄帳戶', hint: '金額不重要，習慣才是你的財庫。' },
  { title: '約一位好久不見的朋友', hint: '貴人運常常藏在舊緣分裡。' },
  { title: '連續三天固定時間睡覺', hint: '身體的節奏穩了，運勢就穩了。' },
  { title: '完成一件拖延已久的小事', hint: '打那通電話、回那封信，清掉心裡的背景程式。' },
  { title: '去一個沒去過的地方走走', hint: '新場景會帶來新靈感與新際遇。' },
  { title: '寫下本週三件感恩的事', hint: '感恩是最便宜也最有效的開運法。' },
  { title: '學一個新技能的入門課', hint: '哪怕只有 30 分鐘，都是未來的種子。' },
  { title: '好好煮或吃一頓飯', hint: '不滑手機，專心品嚐，滋養自己。' },
  { title: '把手機放下一個晚上', hint: '給大腦真正的休息，明天會更清醒。' },
  { title: '主動爭取一次表現機會', hint: '開口提出想法，舞台是自己走上去的。' },
  { title: '捐出或送出一件用不到的物品', hint: '讓物品流動到需要的人手上，福氣也流動。' },
];

/** 分數落在 58~97，偏向正面但有起伏（每日運勢的體驗設計） */
function fortuneScore(rand: () => number): number {
  return 58 + Math.floor(rand() * 40);
}

export function buildDailyFortune(birthDate: string, date: Date): DailyFortune {
  const dateKey = toDateKey(date);
  const rand = seededRandom(hashSeed(`omni-daily|${birthDate}|${dateKey}`));

  const love = fortuneScore(rand);
  const career = fortuneScore(rand);
  const wealth = fortuneScore(rand);
  const health = fortuneScore(rand);
  const overall = Math.round((love + career + wealth + health) / 4);

  return {
    dateKey,
    overall,
    love,
    career,
    wealth,
    health,
    luckyColor: pick(rand, LUCKY_COLORS),
    luckyNumber: 1 + Math.floor(rand() * 99),
    quote: pick(rand, DAILY_QUOTES),
    suitable: pickMany(rand, SUITABLE_POOL, 3),
    avoid: pickMany(rand, AVOID_POOL, 2),
    keyword: pick(rand, DAILY_KEYWORDS),
  };
}

/** ISO 週鍵（週一為一週之始），用於本週任務種子與勾選保存 */
export function toWeekKey(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7; // 週一=0
  d.setDate(d.getDate() - day);
  return toDateKey(d);
}

export function buildWeeklyTasks(birthDate: string, date: Date): WeeklyTask[] {
  const weekKey = toWeekKey(date);
  const rand = seededRandom(hashSeed(`omni-weekly|${birthDate}|${weekKey}`));
  return pickMany(rand, WEEKLY_TASK_POOL, 3).map((task, idx) => ({
    id: `${weekKey}-${idx}`,
    title: task.title,
    hint: task.hint,
  }));
}

/**
 * 節氣／農曆／月相資訊。
 * lunar-javascript 型別宣告（types/lunar-javascript.d.ts）只涵蓋站內
 * 既有用法，這裡以本地介面描述實際存在的 getNextJieQi 等方法，
 * 不修改共用型別檔。
 */
interface JieQiLike {
  getName: () => string;
  getSolar: () => { toYmd: () => string };
}
interface LunarLike {
  getYearInGanZhi: () => string;
  getMonthInChinese: () => string;
  getDayInChinese: () => string;
  getDay: () => number;
  getPrevJieQi: () => JieQiLike;
  getNextJieQi: () => JieQiLike;
}

const MOON_PHASES: { maxAge: number; name: string; hint: string }[] = [
  { maxAge: 1.8, name: '新月', hint: '適合許願與訂新目標，把想要的生活寫下來。' },
  { maxAge: 5.5, name: '眉月', hint: '新計畫萌芽期，小步前進、保持好奇。' },
  { maxAge: 9.2, name: '上弦月', hint: '行動與決策期，遇到阻力就調整方法再上。' },
  { maxAge: 12.9, name: '盈凸月', hint: '衝刺調整期，檢查進度、補強細節。' },
  { maxAge: 16.6, name: '滿月', hint: '收穫與釋放期，適合慶祝成果、放下執念。' },
  { maxAge: 20.3, name: '虧凸月', hint: '分享與感謝期，把收穫分給身邊的人。' },
  { maxAge: 24.0, name: '下弦月', hint: '整理與放下期，斷捨離、原諒、清理。' },
  { maxAge: 27.7, name: '殘月', hint: '沉澱休息期，減少行程、儲備能量。' },
  { maxAge: 29.6, name: '新月', hint: '適合許願與訂新目標，把想要的生活寫下來。' },
];

export function buildCalendarInfo(date: Date): CalendarInfo {
  const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const lunar = solar.getLunar() as unknown as LunarLike;

  let prev = lunar.getPrevJieQi();
  let next = lunar.getNextJieQi();
  // getNextJieQi 在節氣當天會回傳當天本身：此時今天就是該節氣，
  // 改以明天為基準取下一個節氣，讓「目前節氣／下一個節氣」都正確。
  if (next.getSolar().toYmd() === toDateKey(date)) {
    prev = next;
    const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    const tomorrowLunar = Solar.fromYmd(
      tomorrow.getFullYear(),
      tomorrow.getMonth() + 1,
      tomorrow.getDate(),
    ).getLunar() as unknown as LunarLike;
    next = tomorrowLunar.getNextJieQi();
  }
  const nextDateStr = next.getSolar().toYmd();
  const [ny, nm, nd] = nextDateStr.split('-').map((v) => parseInt(v, 10));
  const todayMs = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const nextMs = new Date(ny, nm - 1, nd).getTime();
  const daysToNext = Math.max(0, Math.round((nextMs - todayMs) / 86400000));

  // 月齡近似：農曆初一約為朔（新月），故月齡 ≈ 農曆日 - 1
  const moonAge = Math.max(0, lunar.getDay() - 1);
  const phase =
    MOON_PHASES.find((p) => moonAge < p.maxAge) || MOON_PHASES[MOON_PHASES.length - 1];
  const illumination = Math.round(
    ((1 - Math.cos((2 * Math.PI * moonAge) / 29.53)) / 2) * 100,
  );

  return {
    lunarLabel: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    currentJieQi: prev.getName(),
    currentJieQiDate: prev.getSolar().toYmd(),
    nextJieQi: next.getName(),
    nextJieQiDate: nextDateStr,
    daysToNextJieQi: daysToNext,
    moonPhaseName: phase.name,
    moonAge,
    moonIllumination: illumination,
    moonHint: phase.hint,
  };
}
