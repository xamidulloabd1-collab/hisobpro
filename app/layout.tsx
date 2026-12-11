import type { Metadata } from 'next';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'HisobPro',
  description: 'Every sum under control',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
