import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'モーゲンテック採用情報 | MorgenTech Careers',
  description: 'モーゲンテックで一緒に働きませんか？最新の技術で社会を変える仲間を募集しています。',
  keywords: 'モーゲンテック,MorgenTech,採用,求人,エンジニア,テクノロジー,キャリア',
  authors: [{ name: 'MorgenTech' }],
  openGraph: {
    title: 'モーゲンテック採用情報',
    description: 'モーゲンテックで一緒に働きませんか？最新の技術で社会を変える仲間を募集しています。',
    url: 'https://www.morgentech.net/careers',
    siteName: 'MorgenTech',
    locale: 'ja_JP',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' },
      { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' }
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon-192.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.ico" />
        <meta name="theme-color" content="#FFD700" />
      </head>
      <body>{children}</body>
    </html>
  );
}
