import type { ReactNode, SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number };

function Icon({ size = 22, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const CameraIcon = (p: IconProps) => (
  <Icon {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></Icon>
);
export const FaceScanIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" />
    <circle cx="12" cy="11" r="3" />
    <path d="M7.5 17c1-2 2.6-3 4.5-3s3.5 1 4.5 3" />
  </Icon>
);
export const SnowflakeIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /></Icon>
);
export const ArrowRightIcon = (p: IconProps) => (
  <Icon strokeWidth="2.4" {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
);
export const ChevronLeftIcon = (p: IconProps) => (
  <Icon strokeWidth="2.4" {...p}><path d="M15 6l-6 6 6 6" /></Icon>
);
export const LockIcon = (p: IconProps) => (
  <Icon {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Icon>
);
export const SunIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Icon>
);
export const PersonIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="8" r="4" /><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6" /></Icon>
);
export const GalleryIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <circle cx="9" cy="10" r="1.5" />
    <path d="M4 16l5-4 4 3 3-2 4 3" />
  </Icon>
);
export const CheckIcon = (p: IconProps) => (
  <Icon strokeWidth="2.6" {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>
);
export const AlertIcon = (p: IconProps) => (
  <Icon strokeWidth="2.4" {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></Icon>
);
export const MinusIcon = (p: IconProps) => (
  <Icon strokeWidth="2.4" {...p}><path d="M6 12h12" /></Icon>
);
export const PlusIcon = (p: IconProps) => (
  <Icon strokeWidth="2.4" {...p}><path d="M6 12h12M12 6v12" /></Icon>
);
export const DownloadIcon = (p: IconProps) => (
  <Icon strokeWidth="2.2" {...p}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></Icon>
);
export const ShareIcon = (p: IconProps) => (
  <Icon strokeWidth="2.2" {...p}><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" /></Icon>
);
export const RedoIcon = (p: IconProps) => (
  <Icon strokeWidth="2.2" {...p}><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" /></Icon>
);
export const ShutterIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.5" fill="currentColor" /></Icon>
);
export const MusicIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="17.5" cy="16" r="2.5" />
  </Icon>
);
export const MusicOffIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 18V9M9 5l11-2v10" />
    <circle cx="6.5" cy="18" r="2.5" />
    <path d="M3 3l18 18" />
  </Icon>
);
