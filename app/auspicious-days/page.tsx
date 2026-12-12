import type { Metadata } from 'next';
import AuspiciousDaysClient from './AuspiciousDaysClient';

export const metadata: Metadata = {
  title: '黃道吉日擇日查詢｜結婚、開業、搬家、動土吉日｜Omni-Astrology',
  description:
    '免費擇日查詢：選事項與月份，立即列出結婚嫁娶、訂盟納采、開業開市、搬家移徙、入宅、動土的黃道吉日，附農曆、宜忌與沖煞，免註冊直接查。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/auspicious-days' },
  openGraph: {
    title: '黃道吉日擇日查詢｜Omni-Astrology',
    description:
      '選事項與月份，立即列出結婚、開業、搬家、動土的黃道吉日，附農曆宜忌沖煞。',
    url: 'https://omni-astrology.vercel.app/auspicious-days',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function AuspiciousDaysPage() {
  return <AuspiciousDaysClient />;
}
