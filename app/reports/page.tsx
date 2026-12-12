import type { Metadata } from 'next';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: '深度報告｜流年詳批・合盤詳批・命名報告（即將推出）｜Omni-Astrology',
  description:
    'Omni-Astrology 單次購買深度報告預告：流年詳批、雙人合盤詳批、寶寶與品牌命名報告的內容說明與範例片段。目前尚未開放購買，可先免費使用首頁四合一測算、合盤邀請與姓名學。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/reports' },
  openGraph: {
    title: '深度報告（即將推出）｜Omni-Astrology',
    description:
      '流年詳批、合盤詳批、命名報告內容預告與範例片段。目前尚未開放購買，先免費測算看看。',
    url: 'https://omni-astrology.vercel.app/reports',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

interface ReportCard {
  emoji: string;
  title: string;
  tagline: string;
  mascot: string;
  mascotAlt: string;
  includes: string[];
  sampleTitle: string;
  sample: string;
  freeHref: string;
  freeLabel: string;
}

const REPORTS: ReportCard[] = [
  {
    emoji: '🌊',
    title: '流年詳批',
    tagline: '把未來一年的起伏，拆成每個月看得懂的行動地圖',
    mascot: '/mascots/star-spirit.webp',
    mascotAlt: '紫微小星星吉祥物',
    includes: [
      '未來 12 個月逐月運勢曲線：事業、財運、感情、健康四條線分開看',
      '關鍵衝刺月與保守月清單：哪幾個月適合談判、投資、告白、搬家',
      '紫微大限 × 八字流年 × 西洋占星行運三方交叉驗證，不是單一系統說了算',
      '每個低潮月的具體避凶行動建議（作息、財務、溝通各一招）',
    ],
    sampleTitle: '範例片段（示範文字，非真實命盤）',
    sample:
      '「3 月是今年的財帛宮引動月：正財穩定、偏財有小驚喜，但忌替人作保。4 月夫妻宮逢沖，與伴侶的金錢話題請延後到 5 月再談，成功率明顯更高……」',
    freeHref: '/',
    freeLabel: '先免費看首頁今年運勢',
  },
  {
    emoji: '💞',
    title: '合盤詳批',
    tagline: '從緣分指數，深入到你們真正的相處模式與防踩雷協議',
    mascot: '/mascots/lineup.webp',
    mascotAlt: 'Omni-Astrology 吉祥物們',
    includes: [
      '四合一合盤全解析：占星相位、八字合婚、紫微星曜互動、生命靈數共鳴',
      '靈魂化學反應與核心摩擦點：金錢觀、溝通節奏、情緒引爆場景逐項拆解',
      '致命死穴預警＋雙方防踩雷安全協議（可直接照著約定的條款）',
      '爭吵後 24 小時破局溝通 SOP，含可直接傳訊使用的破冰話術模板',
    ],
    sampleTitle: '範例片段（示範文字，非真實命盤）',
    sample:
      '「你們的吸引力來自太陽元素相生：一個點火、一個助燃。但月亮頻率差異意味著吵架時一方想立刻談清楚、另一方需要先冷靜——請先約定『暫停密語』，90 分鐘後再談……」',
    freeHref: '/synastry-invite',
    freeLabel: '先免費產生合盤邀請連結',
  },
  {
    emoji: '🍼',
    title: '命名報告',
    tagline: '寶寶命名、改名與品牌命名：好聽、好記，也要合八字',
    mascot: '/mascots/divination-bird.webp',
    mascotAlt: '占卜小鳥吉祥物',
    includes: [
      '依出生八字喜用神篩選字義與五行屬性，避開與命盤相沖的字',
      '姓名學五格剖象（天格、人格、地格、外格、總格）逐格吉凶說明',
      '音韻與書寫檢查：諧音、綽號聯想、筆畫繁簡與證件書寫便利性',
      '提供多組候選名＋每組的寓意說明，方便全家一起挑選',
    ],
    sampleTitle: '範例片段（示範文字，非真實命名建議）',
    sample:
      '「此命八字喜木火，候選名『若晴』：若屬木、晴屬火，五行相生；人格 15 畫主福壽圓滿，讀音清亮不易被取諧音綽號，適合……」',
    freeHref: '/name',
    freeLabel: '先免費試姓名學測算',
  },
];

export default function ReportsPage() {
  return (
    <div className="dream-bg min-h-screen text-[#f6f1fb] flex flex-col">
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14 flex-1">
        <div className="text-center mb-10">
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300 mb-2">✦ 深度報告 ✦</p>
          <h1 className="text-2xl sm:text-3xl font-black leading-snug">
            單次購買的深度報告
            <br />
            正在準備中 🌙
          </h1>
          <p className="mt-3 text-sm text-purple-200/90 leading-relaxed max-w-xl mx-auto">
            以下三種報告目前
            <span className="font-bold text-amber-200">尚未開放購買</span>
            ，這頁先讓你看清楚每種報告包含什麼、範例長什麼樣。開放時會在這裡公告，
            在那之前，免費測算都照常可用。
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-pink-300 underline underline-offset-4 hover:text-pink-200"
          >
            ← 回首頁免費測算
          </Link>
        </div>

        <div className="space-y-6">
          {REPORTS.map((report) => (
            <article
              key={report.title}
              className="rounded-3xl border border-pink-300/25 bg-white/5 backdrop-blur-md p-5 sm:p-7 shadow-xl shadow-purple-950/40"
            >
              <div className="flex items-start gap-4 mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.mascot}
                  alt={report.mascotAlt}
                  className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_6px_18px_rgba(244,114,182,0.35)]"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-black">
                      {report.emoji} {report.title}
                    </h2>
                    <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                      即將推出・尚未開放購買
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-purple-200/90">{report.tagline}</p>
                </div>
              </div>

              <h3 className="text-xs font-bold text-purple-200 mb-2">報告內容包含</h3>
              <ul className="space-y-1.5 text-sm text-purple-100/90 leading-relaxed mb-4">
                {report.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pink-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="rounded-2xl bg-[#17102e]/70 border border-purple-400/25 p-4 mb-5">
                <p className="text-[11px] font-bold tracking-wider text-purple-300 mb-1.5">
                  {report.sampleTitle}
                </p>
                <p className="text-sm text-purple-50/95 leading-relaxed">{report.sample}</p>
              </div>

              <Link
                href={report.freeHref}
                className="inline-block rounded-2xl border border-pink-300/40 bg-pink-500/15 px-5 py-3 text-sm font-bold text-pink-100 hover:bg-pink-500/25 transition"
              >
                {report.freeLabel} →
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-8 rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 text-sm leading-relaxed text-purple-100/90">
          <h2 className="text-sm font-bold text-purple-200 mb-2">關於價格與購買方式</h2>
          <p>
            三種單次報告的售價尚未定案，開放購買前會在此頁與結帳頁明確標示。
            目前站上既有的解鎖方案價格為 NT$199（初階深度解析）、NT$399（雙人合盤解鎖）、
            NT$699（高階全盤與三年流年），這是現行方案的價格，
            <span className="font-bold text-purple-50">不等於</span>
            上述三種新報告的售價，請勿以此推估。
          </p>
          <p className="mt-2 text-xs text-purple-200/80">
            報告內容基於傳統民俗統計與心理學模型，純供自我探索與休閒娛樂參考，
            不構成醫療、法律或投資決策依據。範例片段為示範文字，並非任何真實個人的命盤結果。
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
