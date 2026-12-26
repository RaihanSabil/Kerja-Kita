import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'KerjaKita — Job Tracker & AI ATS Career Studio',
  description:
    'Catat progres lamaran, kelola multi-versi CV ATS, dan buat Cover Letter serta persiapan interview dengan AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="font-sans min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
