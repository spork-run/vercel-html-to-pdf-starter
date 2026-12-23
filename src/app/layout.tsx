import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Next.js HTML to PDF Starter — Spork',
  description: 'Generate print-ready Chromium PDFs from Next.js App Router on Vercel without Puppeteer 250 MB bundle limits.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#fff', color: '#141413' }}>{children}</body>
    </html>
  );
}
