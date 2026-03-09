import type { Metadata } from 'next';
import { Providers } from '@/components/common/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'MathFlow - Smart Math Learning',
  description: 'AI-powered math learning with spaced repetition and interleaved practice',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-gray-50 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
