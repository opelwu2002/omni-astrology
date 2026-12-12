/**
 * 擇日查詢邏輯（lib/auspiciousDays.ts）
 * 使用既有套件 lunar-javascript 取得每日農曆、宜忌、沖煞、吉神。
 * 注意：types/lunar-javascript.d.ts 目前只宣告排盤用方法，未含 getDayYi 等擇日方法；
 * 為不更動共用型別檔，這裡以本地介面 + unknown 轉型取用實際存在的 API。
 * 套件回傳的宜忌詞彙為簡體（如「开市」「订盟」），顯示前以對照表轉為繁體。
 */
import { Solar } from 'lunar-javascript';

interface LunarDayApi {
  getMonthInChinese(): string;
  getDayInChinese(): string;
  getDayInGanZhi(): string;
  getYearInGanZhi(): string;
  getDayYi(): string[];
  getDayJi(): string[];
  getDayChongDesc(): string;
  getDaySha(): string;
  getDayJiShen(): string[];
  getDayXiongSha(): string[];
}

interface SolarDayApi {
  getLunar(): LunarDayApi;
  getWeek(): number;
}

const SolarApi = Solar as unknown as {
  fromYmd(year: number, month: number, day: number): SolarDayApi;
};

/** 簡體宜忌詞 → 繁體顯示對照（涵蓋 lunar-javascript 常見詞彙） */
const SIMP_TO_TRAD: Record<string, string> = {
  开市: '開市', 订盟: '訂盟', 纳采: '納采', 嫁娶: '嫁娶', 移徙: '移徙', 入宅: '入宅',
  动土: '動土', 破土: '破土', 修造: '修造', 竖柱: '豎柱', 上梁: '上梁', 盖屋: '蓋屋',
  起基: '起基', 安门: '安門', 出火: '出火', 掘井: '掘井', 造畜稠: '造畜稠', 安葬: '安葬',
  除服: '除服', 成服: '成服', 冠笄: '冠笄', 祭祀: '祭祀', 祈福: '祈福', 求嗣: '求嗣',
  雕刻: '雕刻', 开光: '開光', 安香: '安香', 出行: '出行', 入学: '入學', 斋醮: '齋醮',
  合脊: '合脊', 安碓磑: '安碓磑', 纳财: '納財', 交易: '交易', 立券: '立券', 畋猎: '畋獵',
  结网: '結網', 理发: '理髮', 放水: '放水', 沐浴: '沐浴', 破屋: '破屋', 坏垣: '壞垣',
  馀事勿取: '餘事勿取', 探病: '探病', 入殓: '入殮', 启钻: '啟鑽', 修坟: '修墳', 立碑: '立碑',
  解除: '解除', 诸事不宜: '諸事不宜', 纳畜: '納畜', 安床: '安床', 栽种: '栽種', 作灶: '作灶',
  造庙: '造廟', 造船: '造船', 经络: '經絡', 伐木: '伐木', 安机械: '安機械', 挂匾: '掛匾',
  拆卸: '拆卸', 置产: '置產', 词讼: '詞訟', 治病: '治病', 针灸: '針灸', 教牛马: '教牛馬',
  平治道涂: '平治道塗', 谢土: '謝土', 塑绘: '塑繪', 问名: '問名', 会亲友: '會親友',
  进人口: '進人口', 合帐: '合帳', 行丧: '行喪', 开仓: '開倉', 出货财: '出貨財',
  裁衣: '裁衣', 捕捉: '捕捉', 整手足甲: '整手足甲', 补垣: '補垣', 塞穴: '塞穴',
  断蚁: '斷蟻', 开池: '開池', 牧养: '牧養', 定磉: '定磉', 移柩: '移柩', 造桥: '造橋',
  安葬破土: '安葬破土', 启攒: '啟攢', 馀事: '餘事', 无: '無', 订婚: '訂婚', 结婚: '結婚',
  开业: '開業', 搬家: '搬家', 装修: '裝修', 领证: '領證', 赴任: '赴任', 祈安: '祈安',
  酬神: '酬神', 开工: '開工', 上任: '上任', 见贵: '見貴', 求医: '求醫', 解除婚约: '解除婚約',
};

const SIMP_CHARS: Record<string, string> = {
  临: '臨', 时: '時', 仓: '倉', 将: '將', 圣: '聖', 腊: '臘', 龙: '龍', 马: '馬',
  鸡: '雞', 东: '東', 阳: '陽', 阴: '陰', 贵: '貴', 驿: '驛', 鸣: '鳴', 对: '對',
  岁: '歲', 满: '滿', 执: '執', 闭: '閉', 开: '開', 险: '險', 义: '義', 宝: '寶',
  庆: '慶', 灵: '靈', 凤: '鳳', 禄: '祿', 寿: '壽', 丧: '喪', 鸟: '鳥', 习: '習',
  艺: '藝', 离: '離', 虚: '虛', 会: '會', 坟: '墳', 门: '門', 饰: '飾', 墙: '牆',
  专: '專', 风: '風', 仪: '儀', 货: '貨', 财: '財', 动: '動', 单: '單', 厌: '厭',
  渔: '漁', 帐: '帳', 启: '啟', 钻: '鑽', 废: '廢', 穷: '窮', 医: '醫', 愿: '願',
  贼: '賊', 机: '機', 厕: '廁', 归: '歸', 宁: '寧', 扫: '掃', 挂: '掛', 斋: '齋',
  断: '斷', 蚁: '蟻', 无: '無', 气: '氣', 猎: '獵', 盖: '蓋', 筑: '築', 纯: '純',
  纳: '納', 经: '經', 络: '絡', 结: '結', 网: '網', 绝: '絕', 续: '續', 置: '置',
  产: '產', 补: '補', 触: '觸', 订: '訂', 词: '詞', 讼: '訟', 诸: '諸', 谢: '謝',
  进: '進', 庙: '廟', 桥: '橋', 车: '車', 针: '針', 问: '問', 错: '錯', 冲: '衝',
  馀: '餘', 涂: '塗', 绘: '繪', 坏: '壞', 伤: '傷', 洁: '潔', 损: '損', 尘: '塵',
  陈: '陳', 迁: '遷', 装: '裝', 修: '修', 领: '領', 证: '證', 约: '約', 赴: '赴',
};

export function toTraditional(term: string): string {
  if (SIMP_TO_TRAD[term]) return SIMP_TO_TRAD[term];
  return term
    .split('')
    .map((ch) => SIMP_CHARS[ch] ?? ch)
    .join('');
}

export interface AuspiciousEvent {
  key: string;
  label: string;
  /** 對應 lunar-javascript 宜忌詞（簡體原文，用於比對） */
  yiTerms: string[];
  description: string;
}

export const AUSPICIOUS_EVENTS: AuspiciousEvent[] = [
  { key: 'marriage', label: '結婚嫁娶', yiTerms: ['嫁娶'], description: '婚禮、迎娶、宴客的好日子' },
  { key: 'engagement', label: '訂盟納采', yiTerms: ['订盟', '纳采'], description: '訂婚、提親、納采' },
  { key: 'opening', label: '開業開市', yiTerms: ['开市'], description: '開幕、開市、開工大吉' },
  { key: 'moving', label: '搬家移徙', yiTerms: ['移徙'], description: '搬家、遷移新居' },
  { key: 'housewarming', label: '入宅安床', yiTerms: ['入宅', '安床'], description: '入新宅、安床、入厝' },
  { key: 'groundbreaking', label: '動土修造', yiTerms: ['动土', '修造'], description: '動土、裝修、修造施工' },
  { key: 'travel', label: '出行遠行', yiTerms: ['出行'], description: '出遠門、旅行、赴任' },
  { key: 'signing', label: '簽約交易', yiTerms: ['交易', '立券', '纳财'], description: '簽約、交易、納財進帳' },
  { key: 'praying', label: '祭祀祈福', yiTerms: ['祭祀', '祈福'], description: '拜拜、祈福、安香開光' },
  { key: 'study', label: '入學求學', yiTerms: ['入学'], description: '入學、拜師、開始進修' },
];

export interface DayInfo {
  year: number;
  month: number;
  day: number;
  weekday: string;
  isWeekend: boolean;
  lunarLabel: string;
  ganZhi: string;
  yi: string[];
  ji: string[];
  chong: string;
  sha: string;
  jiShen: string[];
  matched: boolean;
  matchedTerms: string[];
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

/** 沖煞簡轉繁（生肖與方位字多為繁簡同形，僅處理常見差異） */
function chongToTraditional(text: string): string {
  return text
    .replace(/龙/g, '龍')
    .replace(/马/g, '馬')
    .replace(/鸡/g, '雞')
    .replace(/东/g, '東');
}

/**
 * 列出某年某月的每一天，並標記是否適合所選事項
 * 適合條件：宜包含該事項任一詞，且忌不包含該事項任一詞（且忌非「諸事不宜」）。
 */
export function listMonthDays(year: number, month: number, event: AuspiciousEvent): DayInfo[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const result: DayInfo[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const solar = SolarApi.fromYmd(year, month, day);
    const lunar = solar.getLunar();
    const yiRaw = lunar.getDayYi();
    const jiRaw = lunar.getDayJi();
    const matchedTerms = event.yiTerms.filter((t) => yiRaw.includes(t));
    const blocked =
      jiRaw.includes('诸事不宜') || event.yiTerms.some((t) => jiRaw.includes(t));
    const week = solar.getWeek();
    result.push({
      year,
      month,
      day,
      weekday: WEEKDAYS[week],
      isWeekend: week === 0 || week === 6,
      lunarLabel: `${toTraditional(lunar.getMonthInChinese())}月${lunar.getDayInChinese()}`,
      ganZhi: lunar.getDayInGanZhi(),
      yi: yiRaw.map(toTraditional),
      ji: jiRaw.map(toTraditional),
      chong: chongToTraditional(lunar.getDayChongDesc()),
      sha: chongToTraditional(lunar.getDaySha()),
      jiShen: lunar.getDayJiShen().map(toTraditional),
      matched: matchedTerms.length > 0 && !blocked,
      matchedTerms: matchedTerms.map(toTraditional),
    });
  }
  return result;
}
