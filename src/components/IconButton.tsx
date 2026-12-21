import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon-only buttons must have an accessible name. */
  'aria-label': string;
  children: ReactNode;
}

/** 44px round glass button (header back button). */
export function IconButton({ className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={`flex h-11 w-11 flex-none items-center justify-center rounded-full border border-[rgba(255,255,255,.14)] bg-[rgba(255,255,255,.08)] text-cream-50 active:bg-[rgba(255,255,255,.16)] ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
