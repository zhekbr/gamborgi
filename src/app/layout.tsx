import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Marco Gamborgi | Certificados de Autenticidade Cutelaria Damasco',
  description: 'Sistema oficial de emissão e verificação de certificados de autenticidade para facas artesanais de aço Damasco do Mestre Cuteleiro Marco Gamborgi.',
  keywords: ['Cutelaria', 'Marco Gamborgi', 'Faca Damasco', 'Certificado de Autenticidade', 'Mestre Cuteleiro'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body className="bg-steel-950 text-slate-100 min-h-screen flex flex-col antialiased selection:bg-gold-500 selection:text-slate-950 pb-20 md:pb-0" suppressHydrationWarning>
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <footer className="hidden md:block py-6 border-t border-slate-800/60 bg-steel-950 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Marco Gamborgi Cutelaria Artesanal • Todos os direitos reservados</p>
        </footer>
      </body>
    </html>
  );
}
