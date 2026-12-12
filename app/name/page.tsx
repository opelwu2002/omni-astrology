import type { Metadata } from 'next';
import NameClient from './NameClient';

export const metadata: Metadata = {
  title: '姓名學五格分析免費測算｜天格人格地格外格總格｜Omni-Astrology',
  description:
    '免費姓名學五格分析：輸入姓名立即算天格、人格、地格、外格、總格筆劃數理與 81 數理吉凶，附三才五行。支援單姓、複姓、單名、雙名，免註冊直接測。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/name' },
  openGraph: {
    title: '姓名學五格分析免費測算｜Omni-Astrology',
    description:
      '輸入姓名立即算五格筆劃數理與 81 數理吉凶，附三才五行，免註冊直接測。',
    url: 'https://omni-astrology.vercel.app/name',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function NamePage() {
  return <NameClient />;
}
