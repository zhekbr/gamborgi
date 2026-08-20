import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Acesso Restrito | Marco Gamborgi Cutelaria',
  description: 'Acesso ao painel administrativo de certificados Marco Gamborgi.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  // Render without the shared Navbar and footer
  return <>{children}</>;
}
