/**
 * 合盤邀請連結（lib/synastryInvite.ts）
 *
 * 設計原則：
 * - 邀請連結只在 URL query 帶「生日 / 出生時間（可選）/ 性別」三個合盤必要參數，
 *   絕不放姓名、電話、Email 等敏感個資。
 * - 參數以短鍵編碼：d=YYYY-MM-DD、t=HH:mm（可省略）、g=m|f。
 * - 解析一律防呆：格式錯誤、不存在的日期、未來日期都回傳 invalid，
 *   由 UI 顯示友善提示，絕不讓引擎吃到壞資料。
 * - 配對計算直接重用既有合盤引擎（與 components/SynastryView.tsx 相同管線）：
 *   真太陽時校準 → 西洋占星 / 八字 / 紫微 / 生命靈數 → calculateSynastry。
 *   出生地未在連結中傳遞，雙方一律以台北市（DEFAULT_LOCATION）為基準，
 *   出生時間未知時以中午 12:00 估算，並在結果中標記 usedDefaultTime 供 UI 註明。
 */

import { calculateSolarAndUtcTime } from '@/lib/timeUtils';
import { calculateWesternAstrology } from '@/lib/astrology/westernAstrology';
import { calculateBaziChart } from '@/lib/astrology/baziEngine';
import { calculateZiweiChart } from '@/lib/astrology/ziweiEngine';
import { calculateNumerology } from '@/lib/astrology/numerologyEngine';
import { calculateSynastry } from '@/lib/astrology/synastryEngine';
import { DEFAULT_LOCATION } from '@/lib/geoData';
import type { Gender, UserProfile } from '@/types/profile';
import type { SynastryResult } from '@/types/astrology';

/** 合盤邀請所需的最小出生資料（不含姓名等個資） */
export interface InviteBirth {
  birthDate: string; // YYYY-MM-DD
  birthTime?: string; // HH:mm，未知可省略
  gender: Gender;
}

export type ParsedInvite =
  | { status: 'none' }
  | { status: 'invalid'; reason: string }
  | { status: 'ok'; inviter: InviteBirth };

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** 驗證生日字串：格式、真實存在的日期、年份範圍、不可為未來 */
export function validateBirthDate(value: string): string | null {
  const match = DATE_RE.exec(value.trim());
  if (!match) return '生日格式不正確，請用 YYYY-MM-DD（例如 1995-10-24）。';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100) return '出生年份看起來不太對，請再確認一次。';
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return '這個日期不存在（例如 2 月 30 日），請再確認一次。';
  }
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  if (date.getTime() > todayUtc) return '生日不能是未來的日期喔。';
  return null;
}

/** 驗證出生時間字串（空字串視為未知，合法） */
export function validateBirthTime(value: string): string | null {
  if (!value.trim()) return null;
  if (!TIME_RE.test(value.trim())) return '出生時間格式不正確，請用 HH:mm（例如 09:30）。';
  return null;
}

/** 把出生資料編碼成邀請連結的 query string（不含 ?） */
export function encodeInviteParams(birth: InviteBirth): string {
  const params = new URLSearchParams();
  params.set('d', birth.birthDate);
  if (birth.birthTime && TIME_RE.test(birth.birthTime)) {
    params.set('t', birth.birthTime);
  }
  params.set('g', birth.gender === 'male' ? 'm' : 'f');
  return params.toString();
}

/** 產生完整邀請連結（origin 由呼叫端提供，例如 window.location.origin） */
export function buildInviteLink(origin: string, birth: InviteBirth): string {
  return `${origin.replace(/\/+$/, '')}/synastry-invite?${encodeInviteParams(birth)}`;
}

/**
 * 解析邀請連結參數。
 * - 完全沒有 d 參數 → none（一般訪客，顯示建立邀請表單）
 * - 有 d 但內容不合法 → invalid（顯示友善提示＋建立邀請表單）
 * - 合法 → ok（受邀者模式）
 * g 缺漏或不合法時預設 female（紫微大限順逆的估算基準，UI 會註明可請邀請人重發連結）。
 */
export function parseInviteParams(raw: {
  d?: string | null;
  t?: string | null;
  g?: string | null;
}): ParsedInvite {
  const d = (raw.d ?? '').trim();
  if (!d) return { status: 'none' };

  const dateError = validateBirthDate(d);
  if (dateError) return { status: 'invalid', reason: dateError };

  const t = (raw.t ?? '').trim();
  if (t && !TIME_RE.test(t)) {
    return { status: 'invalid', reason: '邀請連結裡的出生時間格式不正確，請請邀請你的人重新產生連結。' };
  }

  const g = (raw.g ?? '').trim().toLowerCase();
  const gender: Gender = g === 'm' || g === 'male' ? 'male' : 'female';

  return {
    status: 'ok',
    inviter: { birthDate: d, birthTime: t || undefined, gender },
  };
}

function toSyntheticProfile(id: string, name: string, birth: InviteBirth): UserProfile {
  return {
    id,
    name,
    gender: birth.gender,
    birthDate: birth.birthDate,
    birthTime: birth.birthTime ?? '12:00',
    location: DEFAULT_LOCATION,
    createdAt: 0,
    notes: '合盤邀請連結（無姓名個資，出生地以台北市估算）',
  };
}

export interface InviteSynastryOutcome {
  result: SynastryResult;
  /** 任一方未提供出生時間、以中午 12:00 估算時為 true */
  usedDefaultTime: boolean;
}

/**
 * 以既有合盤引擎計算邀請人 × 受邀者配對。
 * 管線與 SynastryView 完全一致，確保分數與首頁合盤同口徑。
 */
export function computeInviteSynastry(
  inviter: InviteBirth,
  invitee: InviteBirth
): InviteSynastryOutcome {
  const profileA = toSyntheticProfile('synastry-inviter', '邀請你的人', inviter);
  const profileB = toSyntheticProfile('synastry-invitee', '你', invitee);

  const calcA = calculateSolarAndUtcTime(profileA.birthDate, profileA.birthTime, profileA.location);
  const astroA = calculateWesternAstrology(
    new Date(calcA.utcTimestamp),
    profileA.location.latitude,
    profileA.location.longitude
  );
  const baziA = calculateBaziChart(calcA.trueSolarDate, calcA.trueSolarTimeOnly);
  const ziweiA = calculateZiweiChart(calcA.trueSolarDate, calcA.trueSolarTimeOnly, profileA.gender);
  const numA = calculateNumerology(profileA.birthDate);

  const calcB = calculateSolarAndUtcTime(profileB.birthDate, profileB.birthTime, profileB.location);
  const astroB = calculateWesternAstrology(
    new Date(calcB.utcTimestamp),
    profileB.location.latitude,
    profileB.location.longitude
  );
  const baziB = calculateBaziChart(calcB.trueSolarDate, calcB.trueSolarTimeOnly);
  const ziweiB = calculateZiweiChart(calcB.trueSolarDate, calcB.trueSolarTimeOnly, profileB.gender);
  const numB = calculateNumerology(profileB.birthDate);

  const result = calculateSynastry(
    profileA,
    profileB,
    astroA,
    astroB,
    baziA,
    baziB,
    ziweiA,
    ziweiB,
    numA,
    numB
  );

  return {
    result,
    usedDefaultTime: !inviter.birthTime || !invitee.birthTime,
  };
}
