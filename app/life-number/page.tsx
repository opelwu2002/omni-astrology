import type { Metadata } from 'next';
import ServicePage from '@/components/ServicePage';

export const metadata: Metadata = {
  title: '生命靈數免費測算｜Omni-Astrology 四合一命理平台',
  description:
    '免費算生命靈數：命運數與畢達哥拉斯九宮格連線即時運算，免註冊直接看；再到首頁看 14 維度全景報告與四合一深層解盤。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/life-number' },
  openGraph: {
    title: '生命靈數免費測算｜Omni-Astrology',
    description:
      '免費算生命靈數：命運數與畢達哥拉斯九宮格連線即時運算，免註冊直接看。',
    url: 'https://omni-astrology.vercel.app/life-number',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function LifeNumberPage() {
  return <ServicePage service="life-number" />;
}
