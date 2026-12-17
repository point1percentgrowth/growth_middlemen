import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/lib/auth-context';
import { Toaster } from '@/components/ui/toaster';
import { AssistantWidget } from '@/components/assistant-widget';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '.1%Growth — Small opportunities. Compounding careers.',
  description:
    'A professional job & recruitment marketplace. Discover opportunities, connect with ambitious companies, and build a career that compounds over time.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster />
          <AssistantWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
