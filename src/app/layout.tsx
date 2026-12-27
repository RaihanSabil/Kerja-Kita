import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'OurKerja — Ekosistem Karier & Pelacak Lamaran Kerja Berbasis AI',
  description:
    'Kelola Master Career Profile, susun CV ATS multi-versi, cocokkan Job Description, latih interview metode STAR, dan pantau progres lamaran kerja dalam satu platform.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-[#F8FAFC] text-slate-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
