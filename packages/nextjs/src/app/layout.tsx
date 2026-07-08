import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Wake Up',
  description: '基于 BOT Chain 的早起质押挑战，用真实链上历史驱动 AI 教练建议',
  keywords: ['Web3', 'DAO', '早起', '习惯养成', '区块链', '醒了吗'],
  authors: [{ name: '醒了吗团队' }],
  openGraph: {
    title: 'Wake Up',
    description: '用 BOT Chain 和 AI Coach 帮你战胜起床困难症',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
