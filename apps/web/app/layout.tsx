import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Talentia',
  description: 'Reclutamiento con IA — score explicable, la decisión siempre es tuya.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
