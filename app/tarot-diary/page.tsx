import type { Metadata } from 'next';
import TarotDiaryClient from './TarotDiaryClient';

export const metadata: Metadata = {
  title: '塔羅日記｜每日抽一張牌記錄心情・只存自己裝置｜Omni-Astrology',
  description:
    '每天抽一張大阿爾克那塔羅牌（含正逆位與今日小指引），寫下心情與生活筆記，累積連續天數與最常抽到的牌統計。日記只存在你自己的裝置，不上傳。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/tarot-diary' },
  openGraph: {
    title: '塔羅日記｜每日一牌記錄心情｜Omni-Astrology',
    description:
      '每日抽一張大阿爾克那、寫心情筆記、回顧歷史與統計。資料只存自己裝置，不上傳。',
    url: 'https://omni-astrology.vercel.app/tarot-diary',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function TarotDiaryPage() {
  return <TarotDiaryClient />;
}
