import { ReactNode, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { LEGAL } from '@/lib/legal';

export const LegalSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-3">
    <h2 className="text-xl font-semibold text-foreground">{title}</h2>
    <div className="space-y-3 text-sm leading-relaxed text-foreground/80 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_a]:text-primary [&_a]:underline">
      {children}
    </div>
  </section>
);

const LegalLayout = ({ title, children }: { title: string; children: ReactNode }) => {
  useEffect(() => {
    document.title = `${title} | PisoGo`;
  }, [title]);

  return (
    <div className="min-h-screen bg-muted">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <article className="mx-auto max-w-3xl space-y-8 rounded-lg bg-card p-6 shadow-sm md:p-10">
          <header className="space-y-2 border-b border-border pb-6">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">Última actualización: {LEGAL.updated}</p>
          </header>
          {children}
          <nav className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-6 text-sm">
            <Link to="/aviso-legal" className="text-primary underline">Aviso legal</Link>
            <Link to="/privacy-policy" className="text-primary underline">Política de privacidad</Link>
            <Link to="/politica-cookies" className="text-primary underline">Política de cookies</Link>
          </nav>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default LegalLayout;
