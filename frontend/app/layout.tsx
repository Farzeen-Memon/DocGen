import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DocGen AI – Automatic Documentation Generator & Codebase Intelligence',
  description: 'AI-powered developer tool that automatically understands software repositories and generates comprehensive technical documentation and RAG AI chat.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-dark-bg text-slate-100 min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
