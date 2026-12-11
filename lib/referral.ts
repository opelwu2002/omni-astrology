/**
 * 輕量版邀請制（第三階段 3-1 輕量版）
 *
 * 純前端邏輯，無外部依賴、無後端、無金流。
 * 邀請狀態一律以 localStorage 為準；後台寫入目前在 Vercel 上存不住，
 * 所以本機制不依賴任何後端寫入，換裝置／清除瀏覽資料會遺失紀錄，
 * UI 上會誠實說明此限制。
 *
 * 代碼格式（兩種）：
 *   邀請碼   OMNI-XXXXXX
 *   獎勵兌換碼 REWARD-XXXXXX
 * 6 碼本體採 32 進位字母（排除 0/O/1/I/L 以免看錯），結構為：
 *   [0..1] 產生日（自 2026-01-01 起的天數，base32 兩碼，效期 7 天可驗證）
 *   [2..3] 隨機碼
 *   [4..5] 檢查碼（前 4 碼加權和 mod 1024，base32 兩碼）
 * 效期寫進代碼本身，任何裝置不需後端即可驗證是否過期。
 * 注意：天數欄位為 10 位元（0~1023），自 2026-01-01 起約可用到 2028-10-18，
 * 之後會循環；屆時請改版代碼格式。
 * 輕量版誠實說明：檢查碼只能防止打錯字，不能防止偽造——因為驗證是純前端、
 * 無後端發行紀錄，任何人照著演算法都能產生格式正確的代碼。防刷在本版只靠
 * 「每台裝置邀請獎勵上限 3 次」與「已兌換清單」；正式防偽造要等第四階段後端。
 * 另：隨機部分為 2 碼（每日 1024 種），同一天大量產生時可能重複；重複的邀請碼
 * 在本版無後端歸屬的前提下不影響領取（獎勵發給當下這台裝置），重複的兌換碼
 * 若被同一邀請人收到，第二組會被擋為「已兌換過」，請朋友重新產生一組即可。
 */

export const REFERRAL_STORAGE_KEY = 'omni-referral-v1';
export const PROFILES_STORAGE_KEY = 'omni-astrology-profiles-v1';

export const INVITE_CODE_PREFIX = 'OMNI';
export const REWARD_CODE_PREFIX = 'REWARD';
export const CODE_VALID_DAYS = 7;
export const MAX_REWARD_COUNT = 3;
export const SITE_URL = 'https://omni-astrology.vercel.app';

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // 32 字元，排除 0/O/1/I/L
const CODE_EPOCH_MS = Date.UTC(2026, 0, 1); // 2026-01-01 UTC
const DAY_MS = 24 * 60 * 60 * 1000;

export type CodeKind = 'invite' | 'reward';

export interface ReferralState {
  /** 我的邀請碼（OMNI-XXXXXX） */
  myCode: string;
  /** 我的邀請碼產生時間（ms epoch） */
  myCodeCreatedAt: number;
  /** 經 ?inv= 連結帶入的邀請人代碼（尚未領取獎勵前） */
  pendingInviter: string | null;
  /** 收到邀請連結的時間（ms epoch） */
  pendingInviterAt: number | null;
  /** 收到邀請連結當下的命盤檔案數（輔助判斷是否已完成測算） */
  inviteBaselineProfiles: number | null;
  /** 被邀請獎勵是否已領取（每台裝置限一次） */
  claimedInviteReward: boolean;
  /** 我產生給邀請人的獎勵兌換碼清單（REWARD-XXXXXX） */
  myRewardCodes: string[];
  /** 我已兌換過的獎勵兌換碼清單 */
  redeemedRewardCodes: string[];
  /** 我因邀請完成而獲得的獎勵次數（= redeemedRewardCodes.length，上限 3） */
  inviteCompletions: number;
  /** 我的免費進階解讀額度（次數；用於解鎖深層解盤維度二，一次扣 1） */
  freeDeepReads: number;
}

export type ValidateResult =
  | { valid: true; kind: CodeKind; createdAt: number; expiresAt: number }
  | { valid: false; reason: 'format' | 'expired' | 'future' };

export type ClaimResult =
  | { ok: true; rewardCode: string; expiresAt: number }
  | { ok: false; reason: 'no-inviter' | 'already-claimed' | 'expired' | 'invalid' };

export type RedeemResult =
  | { ok: true }
  | {
      ok: false;
      reason:
        | 'format'
        | 'expired'
        | 'future'
        | 'already'
        | 'own-code'
        | 'cap'
        | 'not-a-reward-code';
    };

/* ---------------- 代碼產生與驗證 ---------------- */

function dayIndexOf(date: Date): number {
  return Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - CODE_EPOCH_MS) / DAY_MS);
}

function toBase32Pair(value: number): [string, string] {
  const v = ((value % 1024) + 1024) % 1024;
  return [ALPHABET[Math.floor(v / 32)], ALPHABET[v % 32]];
}

function fromBase32Pair(high: string, low: string): number {
  return ALPHABET.indexOf(high) * 32 + ALPHABET.indexOf(low);
}

function checksumChars(body: string): [string, string] {
  const weights = [7, 5, 3, 11];
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    sum += ALPHABET.indexOf(body[i]) * weights[i];
  }
  return toBase32Pair(sum);
}

function randomChars(count: number): string {
  let out = '';
  const buf = new Uint32Array(count);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < count; i++) out += ALPHABET[buf[i] % 32];
  } else {
    for (let i = 0; i < count; i++) out += ALPHABET[Math.floor(Math.random() * 32)];
  }
  return out;
}

/** 產生一組 6 碼本體（內含產生日＋檢查碼） */
function generateCodeBody(now: Date = new Date()): string {
  const [dHigh, dLow] = toBase32Pair(dayIndexOf(now));
  const rand = randomChars(2);
  const body = `${dHigh}${dLow}${rand}`;
  const [cHigh, cLow] = checksumChars(body);
  return `${body}${cHigh}${cLow}`;
}

export function generateInviteCode(now: Date = new Date()): string {
  return `${INVITE_CODE_PREFIX}-${generateCodeBody(now)}`;
}

export function generateRewardCode(now: Date = new Date()): string {
  return `${REWARD_CODE_PREFIX}-${generateCodeBody(now)}`;
}

function codeBodyOf(code: string, prefix: string): string | null {
  const trimmed = code.trim().toUpperCase();
  const full = `${prefix}-`;
  if (!trimmed.startsWith(full)) return null;
  const body = trimmed.slice(full.length);
  if (body.length !== 6) return null;
  for (const ch of body) {
    if (!ALPHABET.includes(ch)) return null;
  }
  return body;
}

/** 驗證一組代碼（格式＋檢查碼＋7 天效期），不需後端。 */
export function validateCode(code: string): ValidateResult {
  const trimmed = code.trim().toUpperCase();
  let kind: CodeKind;
  let body: string | null;
  if (trimmed.startsWith(`${INVITE_CODE_PREFIX}-`)) {
    kind = 'invite';
    body = codeBodyOf(trimmed, INVITE_CODE_PREFIX);
  } else if (trimmed.startsWith(`${REWARD_CODE_PREFIX}-`)) {
    kind = 'reward';
    body = codeBodyOf(trimmed, REWARD_CODE_PREFIX);
  } else {
    return { valid: false, reason: 'format' };
  }
  if (!body) return { valid: false, reason: 'format' };

  const [cHigh, cLow] = checksumChars(body.slice(0, 4));
  if (body[4] !== cHigh || body[5] !== cLow) {
    return { valid: false, reason: 'format' };
  }

  const createdDay = fromBase32Pair(body[0], body[1]);
  const today = dayIndexOf(new Date());
  const ageDays = today - createdDay;
  if (ageDays < -1) return { valid: false, reason: 'future' };
  if (ageDays > CODE_VALID_DAYS) return { valid: false, reason: 'expired' };

  const createdAt = CODE_EPOCH_MS + createdDay * DAY_MS;
  return {
    valid: true,
    kind,
    createdAt,
    expiresAt: createdAt + CODE_VALID_DAYS * DAY_MS,
  };
}

/* ---------------- localStorage 紀錄 ---------------- */

function defaultState(): ReferralState {
  const now = Date.now();
  return {
    myCode: generateInviteCode(new Date(now)),
    myCodeCreatedAt: now,
    pendingInviter: null,
    pendingInviterAt: null,
    inviteBaselineProfiles: null,
    claimedInviteReward: false,
    myRewardCodes: [],
    redeemedRewardCodes: [],
    inviteCompletions: 0,
    freeDeepReads: 0,
  };
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadReferralState(): ReferralState {
  const fallback = defaultState();
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (!raw) {
      saveReferralState(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<ReferralState>;
    let myCode =
      typeof parsed.myCode === 'string' && parsed.myCode.startsWith(`${INVITE_CODE_PREFIX}-`)
        ? parsed.myCode
        : fallback.myCode;
    let myCodeCreatedAt =
      typeof parsed.myCodeCreatedAt === 'number' ? parsed.myCodeCreatedAt : fallback.myCodeCreatedAt;
    // 我的邀請碼過期（7 天）後自動換一組新的，避免使用者一直拿著失效碼分享
    const check = validateCode(myCode);
    if (!check.valid && check.reason === 'expired') {
      myCode = fallback.myCode;
      myCodeCreatedAt = fallback.myCodeCreatedAt;
    }
    const merged: ReferralState = {
      ...fallback,
      ...parsed,
      myCode,
      myCodeCreatedAt,
      myRewardCodes: Array.isArray(parsed.myRewardCodes) ? parsed.myRewardCodes : [],
      redeemedRewardCodes: Array.isArray(parsed.redeemedRewardCodes) ? parsed.redeemedRewardCodes : [],
      inviteCompletions: typeof parsed.inviteCompletions === 'number' ? parsed.inviteCompletions : 0,
      freeDeepReads: typeof parsed.freeDeepReads === 'number' ? Math.max(0, parsed.freeDeepReads) : 0,
    };
    return merged;
  } catch {
    return fallback;
  }
}

export function saveReferralState(state: ReferralState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 儲存空間不足等情況：靜默失敗，UI 不因此崩潰
  }
}

/** 我的邀請連結（全站統一用首頁連結 ?inv=，InviteCapture 在 layout 掛載，全站都接得到） */
export function getInviteLink(code: string): string {
  return `${SITE_URL}/?inv=${code}`;
}

/** 讀取目前命盤檔案數（唯讀 useProfileStore 的持久化 key，僅作輔助提示） */
export function getProfileCount(): number {
  if (!isBrowser()) return 0;
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const profiles = parsed?.state?.profiles;
    return Array.isArray(profiles) ? profiles.length : 0;
  } catch {
    return 0;
  }
}

/* ---------------- 邀請連結承接 ---------------- */

/** 收到 ?inv=CODE 時呼叫：驗證後存入 pendingInviter。回傳是否承接成功。 */
export function captureInviter(code: string): { ok: boolean; reason?: 'format' | 'expired' | 'future' | 'own-code' } {
  const state = loadReferralState();
  const trimmed = code.trim().toUpperCase();
  if (trimmed === state.myCode) return { ok: false, reason: 'own-code' };
  const result = validateCode(trimmed);
  if (!result.valid) return { ok: false, reason: result.reason };
  if (result.kind !== 'invite') return { ok: false, reason: 'format' };
  if (state.claimedInviteReward) return { ok: false, reason: 'format' };
  state.pendingInviter = trimmed;
  state.pendingInviterAt = Date.now();
  state.inviteBaselineProfiles = getProfileCount();
  saveReferralState(state);
  return { ok: true };
}

/* ---------------- 被邀請人領取獎勵 ---------------- */

/**
 * 被邀請人完成一次測算後主動確認領取（輕量版：以使用者確認為準，
 * 另以命盤檔案數作輔助提示；無後端可驗證，UI 會說明這是輕量版做法）。
 * 成功：被邀請人 +1 免費進階解讀額度，並產生一組 REWARD-XXXXXX
 * 獎勵兌換碼，請他轉交邀請人兌換（邀請人兌換後也得 1 次額度）。
 */
export function claimInviteeReward(): ClaimResult {
  const state = loadReferralState();
  if (!state.pendingInviter) return { ok: false, reason: 'no-inviter' };
  if (state.claimedInviteReward) return { ok: false, reason: 'already-claimed' };
  const result = validateCode(state.pendingInviter);
  if (!result.valid) {
    return { ok: false, reason: result.reason === 'expired' ? 'expired' : 'invalid' };
  }
  const rewardCode = generateRewardCode();
  state.claimedInviteReward = true;
  state.freeDeepReads += 1;
  state.myRewardCodes = [...state.myRewardCodes, rewardCode];
  state.pendingInviter = null;
  state.pendingInviterAt = null;
  saveReferralState(state);
  return { ok: true, rewardCode, expiresAt: Date.now() + CODE_VALID_DAYS * DAY_MS };
}

/* ---------------- 邀請人兌換獎勵碼 ---------------- */

/**
 * 兌換一組 REWARD-XXXXXX 獎勵兌換碼。
 * 檢查：格式＋檢查碼、是否為邀請碼（誤貼）、是否自己產生的碼、
 * 是否已兌換過、是否過期、邀請獎勵上限 3 次。
 * 通過：免費進階解讀額度 +1，邀請完成數 +1。
 */
export function redeemRewardCode(input: string): RedeemResult {
  const trimmed = input.trim().toUpperCase();
  const state = loadReferralState();

  if (trimmed.startsWith(`${INVITE_CODE_PREFIX}-`)) {
    return { ok: false, reason: 'not-a-reward-code' };
  }
  const result = validateCode(trimmed);
  if (!result.valid) {
    if (result.reason === 'expired') return { ok: false, reason: 'expired' };
    if (result.reason === 'future') return { ok: false, reason: 'future' };
    return { ok: false, reason: 'format' };
  }
  if (result.kind !== 'reward') return { ok: false, reason: 'not-a-reward-code' };
  if (state.myRewardCodes.includes(trimmed)) return { ok: false, reason: 'own-code' };
  if (state.redeemedRewardCodes.includes(trimmed)) return { ok: false, reason: 'already' };
  if (state.inviteCompletions >= MAX_REWARD_COUNT) return { ok: false, reason: 'cap' };

  state.redeemedRewardCodes = [...state.redeemedRewardCodes, trimmed];
  state.inviteCompletions += 1;
  state.freeDeepReads += 1;
  saveReferralState(state);
  return { ok: true };
}

/* ---------------- 額度兌現（維度二解鎖） ---------------- */

/** 讀取目前免費進階解讀額度 */
export function getFreeDeepReads(): number {
  return loadReferralState().freeDeepReads;
}

/** 扣 1 次免費額度（InterpretationView 維度二獎勵解鎖時呼叫）。額度不足回傳 false。 */
export function consumeFreeDeepRead(): boolean {
  const state = loadReferralState();
  if (state.freeDeepReads <= 0) return false;
  state.freeDeepReads -= 1;
  saveReferralState(state);
  return true;
}

/** 白話錯誤訊息（供邀請頁顯示） */
export function redeemErrorMessage(reason: 'format' | 'expired' | 'future' | 'already' | 'own-code' | 'cap' | 'not-a-reward-code'): string {
  switch (reason) {
    case 'format':
      return '代碼格式不正確。請確認是 REWARD- 開頭、後面 6 碼英數字，例如 REWARD-ABC123。';
    case 'expired':
      return '這組兌換碼已超過 7 天效期，無法兌換。請朋友重新完成一次測算、產生新的兌換碼給你。';
    case 'future':
      return '這組兌換碼的日期看起來有問題（產生日在未來），請確認沒有打錯字。';
    case 'already':
      return '這組兌換碼已經兌換過了，不能重複兌換。';
    case 'own-code':
      return '這是你自己產生的兌換碼，不能自己兌換給自己喔。請把兌換碼交給邀請你的人。';
    case 'cap':
      return `你已達到邀請獎勵上限（${MAX_REWARD_COUNT} 次），這組兌換碼無法再兌換。謝謝你幫忙推廣！`;
    case 'not-a-reward-code':
      return '這是邀請碼（OMNI- 開頭），不是兌換碼。邀請碼請用連結分享給朋友；兌換請輸入朋友完成測算後給你的 REWARD- 開頭兌換碼。';
    default:
      return '兌換失敗，請再試一次。';
  }
}

export function claimErrorMessage(reason: 'no-inviter' | 'already-claimed' | 'expired' | 'invalid'): string {
  switch (reason) {
    case 'no-inviter':
      return '目前沒有待領取的邀請。請先用朋友給你的邀請連結（?inv= 開頭的網址）進站，再回來領取。';
    case 'already-claimed':
      return '你已經領過這次邀請獎勵了，每台裝置限領一次。';
    case 'expired':
      return '邀請碼已超過 7 天效期，無法領取獎勵。請朋友重新產生邀請連結給你。';
    case 'invalid':
      return '邀請碼無效，請確認是從朋友的邀請連結進站的。';
    default:
      return '領取失敗，請再試一次。';
  }
}
