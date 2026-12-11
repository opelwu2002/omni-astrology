import type { Metadata } from 'next';
import ServicePage from '@/components/ServicePage';

export const metadata: Metadata = {
  title: '紫微斗數免費排盤｜Omni-Astrology 四合一命理平台',
  description:
    '免費排紫微斗數十二宮命盤：命宮主星、十四主星、五行局即時運算，免註冊直接看；再到首頁看 14 維度全景報告與四合一深層解盤。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/ziwei' },
  openGraph: {
    title: '紫微斗數免費排盤｜Omni-Astrology',
    description:
      '免費排紫微斗數十二宮命盤：命宮主星、十四主星、五行局即時運算，免註冊直接看。',
    url: 'https://omni-astrology.vercel.app/ziwei',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function ZiweiPage() {
  return <ServicePage service="ziwei" />;
}
