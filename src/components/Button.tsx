import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'dark';

const VARIANTS: Record<ButtonVariant, string> = {
  // §3 primary: red-600, white 18/700, h58, shadow.
  primary: 'h-[58px] rounded-[29px] bg-red-600 text-[18px] font-bold text-white shadow-primary active:brightness-95',
  // §3 secondary on dark: translucent fill, gold border.
  secondary:
    'h-[58px] rounded-[29px] border-[1.5px] border-[rgba(242,193,78,.7)] bg-[rgba(255,255,255,.08)] text-[17px] font-semibold text-cream-50 active:bg-[rgba(255,255,255,.14)]',
  // §3 secondary on snow: solid night-900, white text, gold icon.
  dark: 'h-[54px] rounded-[27px] bg-night-900 text-base font-semibold text-cream-50 [&_svg]:text-gold-400 active:brightness-125',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  iconAfter?: ReactNode;
}

export function Button({ variant = 'primary', icon, iconAfter, className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={`flex w-full items-center justify-center gap-2.5 px-5 transition disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      <span>{children}</span>
      {iconAfter}
    </button>
  );
}
