import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border px-6 py-16 lg:px-24">
      <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
        <div>
          <p className="text-lg font-semibold tracking-tight text-foreground">
            Later
          </p>
          <p className="mt-1 text-sm text-muted-fg">
            Minimal scheduling, maximum clarity.
          </p>
        </div>
        <Link
          href="/app"
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-opacity hover:opacity-70"
        >
          Open App
          <ArrowRight size={14} />
        </Link>
      </div>
    </footer>
  );
}
