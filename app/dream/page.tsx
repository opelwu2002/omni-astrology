import type { Metadata } from 'next';
import DreamClient from './DreamClient';

export const metadata: Metadata = {
  title: '周公解夢免費查詢｜夢見蛇、掉牙、前任是什麼意思｜Omni-Astrology',
  description:
    '免費解夢查詢：輸入夢境關鍵字，立即看傳統解析、吉凶傾向與心理層面提醒。夢見蛇、掉牙、前任、結婚、飛翔等常見夢境全收錄，免註冊直接查。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/dream' },
  openGraph: {
    title: '周公解夢免費查詢｜Omni-Astrology',
    description:
      '輸入夢境關鍵字，立即看傳統解析、吉凶傾向與心理層面提醒，免註冊直接查。',
    url: 'https://omni-astrology.vercel.app/dream',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function DreamPage() {
  return <DreamClient />;
}
