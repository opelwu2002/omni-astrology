import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import InviteCapture from '@/components/InviteCapture';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Omni-Astrology 四合一全方位中西命理平台',
  description: '整合西洋占星、紫微斗數、八字命理與生命靈數的現代化全方位命理運算平台',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: {
    canonical: 'https://omni-astrology.vercel.app',
  },
  openGraph: {
    title: 'Omni-Astrology 四合一全方位中西命理平台',
    description: '整合西洋占星、紫微斗數、八字命理與生命靈數的現代化全方位命理運算平台',
    url: 'https://omni-astrology.vercel.app',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
  verification: {
    google: '67Yo8sRC_Tt0cHB4KjdM29KeyGpIaI4nkJeXGB3zhPU',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#17102e] text-[#f6f1fb] selection:bg-pink-400 selection:text-white">
        <InviteCapture />
        {children}
      </body>
    </html>
  );
}