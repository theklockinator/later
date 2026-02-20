import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { Footer } from '@/components/landing/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-border/50 bg-background/80 px-6 py-3 backdrop-blur-sm lg:px-24">
        <Link
          href="/"
          className="text-base font-semibold tracking-tight text-foreground"
        >
          Later
        </Link>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-opacity hover:opacity-70"
          >
            Open App
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl pt-14">
        <Hero />
        <Features />
      </main>

      <div className="mx-auto max-w-5xl">
        <Footer />
      </div>
    </div>
  );
}
