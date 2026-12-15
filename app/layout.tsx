import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
<<<<<<< HEAD
import { AuthProvider } from '@/lib/auth-context';
=======
import { AuthProvider } from '@/lib/supabase/auth-context';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '.1%Growth — Small opportunities. Compounding careers.',
  description:
    'A professional job & recruitment marketplace. Discover opportunities, connect with ambitious companies, and build a career that compounds over time.',
<<<<<<< HEAD
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
=======
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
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
        </AuthProvider>
      </body>
    </html>
  );
}
