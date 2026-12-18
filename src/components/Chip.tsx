import type { ReactNode } from 'react';

export function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5 rounded-full bg-[rgba(255,255,255,.07)] px-3 py-2 text-[13px] short:py-1.5 text-[#E7EDF2] [&_svg]:text-gold-400">
      {icon}
      {children}
    </li>
  );
}
