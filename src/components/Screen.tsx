import type { ReactNode } from 'react';

/** Full-height sky background for one step. Decor goes in first, content on top. */
export function Screen({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section
      aria-label={label}
      className="relative flex min-h-dvh flex-col overflow-hidden bg-sky text-cream-50"
    >
      {children}
    </section>
  );
}
