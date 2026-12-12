import type { Metadata } from 'next';
import DailyPageClient from './DailyPageClient';

export const metadata: Metadata = {
  title: '每日運勢卡免費測｜Omni-Astrology 四合一命理平台',
  description:
    '輸入生日免費看今日運勢：整體、感情、事業、財運、健康分數，幸運色與幸運數字、今日宜忌、本週三件小事，還有節氣與月相提醒。免註冊、免登入，每天回來抽一張屬於你的運勢卡。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/daily' },
  openGraph: {
    title: '每日運勢卡免費測｜Omni-Astrology',
    description:
      '輸入生日免費看今日運勢分數、幸運色、宜忌與本週三件小事，免註冊直接看。',
    url: 'https://omni-astrology.vercel.app/daily',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function DailyPage() {
  return <DailyPageClient />;
}
