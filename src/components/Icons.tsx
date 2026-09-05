import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
};

export function Icon({ path, ...props }: IconProps & { path: string }) {
  return (
    <svg {...base} aria-hidden="true" width="20" height="20" {...props}>
      <path d={path} />
    </svg>
  );
}

export const SearchIcon = (p: IconProps) => (
  <Icon {...p} path="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
);
export const MenuIcon = (p: IconProps) => <Icon {...p} path="M4 6h16M4 12h16M4 18h16" />;
export const CloseIcon = (p: IconProps) => <Icon {...p} path="M6 6l12 12M18 6L6 18" />;
export const ChevronDown = (p: IconProps) => <Icon {...p} path="m6 9 6 6 6-6" />;
export const ChevronRight = (p: IconProps) => <Icon {...p} path="m9 6 6 6-6 6" />;
export const ChevronLeft = (p: IconProps) => <Icon {...p} path="m15 6-6 6 6 6" />;
export const CheckIcon = (p: IconProps) => <Icon {...p} path="M20 6 9 17l-5-5" />;
export const PlayIcon = (p: IconProps) => <Icon {...p} path="M7 4.5v15l12-7.5-12-7.5z" />;
export const ClockIcon = (p: IconProps) => (
  <Icon {...p} path="M12 7v5l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
);
export const UsersIcon = (p: IconProps) => (
  <Icon
    {...p}
    path="M17 20v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM22 20v-1a4 4 0 00-3-3.87M16 4.13A4 4 0 0119 8"
  />
);
export const BookIcon = (p: IconProps) => (
  <Icon
    {...p}
    path="M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"
  />
);
export const AwardIcon = (p: IconProps) => (
  <Icon {...p} path="M12 15a6 6 0 100-12 6 6 0 000 12zm-3.6 1.4L7 22l5-2 5 2-1.4-5.6" />
);
export const StarIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="16" height="16" {...p}>
    <path d="M12 2.5l2.9 5.9 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.4l1.2-6.5L2.5 9.3l6.6-.9L12 2.5z" />
  </svg>
);
export const StarOutline = (p: IconProps) => (
  <Icon {...p} path="M12 2.5l2.9 5.9 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.4l1.2-6.5L2.5 9.3l6.6-.9L12 2.5z" />
);
export const MailIcon = (p: IconProps) => (
  <Icon {...p} path="M4 4h16v16H4zM4 6l8 6 8-6" />
);
export const PhoneIcon = (p: IconProps) => (
  <Icon
    {...p}
    path="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"
  />
);
export const MapPinIcon = (p: IconProps) => (
  <Icon {...p} path="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6z" />
);
export const WhatsappIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="20" height="20" {...p}>
    <path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.2-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-1.6-.8-2.6-1.4-3.7-3.2-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1120.2 12 8.2 8.2 0 0112 20.2z" />
  </svg>
);
export const GlobeIcon = (p: IconProps) => (
  <Icon {...p} path="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0c2.5-2.4 3.8-5.4 3.8-9S14.5 5.4 12 3C9.5 5.4 8.2 8.4 8.2 12s1.3 6.6 3.8 9zM3.2 9h17.6M3.2 15h17.6" />
);
export const UserIcon = (p: IconProps) => (
  <Icon {...p} path="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
);
export const LogoutIcon = (p: IconProps) => (
  <Icon {...p} path="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
);
export const DownloadIcon = (p: IconProps) => (
  <Icon {...p} path="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
);
export const BookmarkIcon = (p: IconProps) => (
  <Icon {...p} path="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
);
export const BookmarkFilled = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="20" height="20" {...p}>
    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
  </svg>
);
export const ChartIcon = (p: IconProps) => (
  <Icon {...p} path="M3 3v18h18M7 15l3-4 3 3 5-7" />
);
export const SettingsIcon = (p: IconProps) => (
  <Icon
    {...p}
    path="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1A1.7 1.7 0 008.9 19a1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1A1.7 1.7 0 004.6 8.9a1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"
  />
);
export const TrashIcon = (p: IconProps) => (
  <Icon {...p} path="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m2 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" />
);
export const EditIcon = (p: IconProps) => (
  <Icon {...p} path="M11 4H4v16h16v-7M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
);
export const PlusIcon = (p: IconProps) => <Icon {...p} path="M12 5v14M5 12h14" />;
export const CreditCardIcon = (p: IconProps) => (
  <Icon {...p} path="M3 6h18v12H3zM3 10h18" />
);
export const ShieldIcon = (p: IconProps) => (
  <Icon {...p} path="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
);
export const DeviceIcon = (p: IconProps) => (
  <Icon {...p} path="M4 4h16v12H4zM8 20h8M12 16v4" />
);
export const SparkIcon = (p: IconProps) => (
  <Icon {...p} path="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
);
export const AlertIcon = (p: IconProps) => (
  <Icon {...p} path="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
);
export const FileIcon = (p: IconProps) => (
  <Icon {...p} path="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6" />
);
export const QuizIcon = (p: IconProps) => (
  <Icon {...p} path="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
);

export const PauseIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="20" height="20" {...p}>
    <path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" />
  </svg>
);
export const PlayFilled = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="20" height="20" {...p}>
    <path d="M7 4.5v15l12-7.5-12-7.5z" />
  </svg>
);
export const VolumeIcon = (p: IconProps) => (
  <Icon {...p} path="M11 5 6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
);
export const MutedIcon = (p: IconProps) => (
  <Icon {...p} path="M11 5 6 9H3v6h3l5 4V5zM22 9l-6 6M16 9l6 6" />
);
export const FullscreenIcon = (p: IconProps) => (
  <Icon {...p} path="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
);
export const ExitFullscreenIcon = (p: IconProps) => (
  <Icon {...p} path="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5" />
);
export const RewindIcon = (p: IconProps) => (
  <Icon {...p} path="M11 19 3 12l8-7v14zM21 19l-8-7 8-7v14z" />
);
export const ForwardIcon = (p: IconProps) => (
  <Icon {...p} path="M13 5l8 7-8 7V5zM3 5l8 7-8 7V5z" />
);
export const EyeIcon = (p: IconProps) => (
  <Icon {...p} path="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7zM12 15a3 3 0 100-6 3 3 0 000 6z" />
);
export const EyeOffIcon = (p: IconProps) => (
  <Icon
    {...p}
    path="M17.9 17.9A10.7 10.7 0 0112 20c-7 0-11-8-11-8a19.5 19.5 0 015.1-6M9.9 4.2A10.9 10.9 0 0112 4c7 0 11 8 11 8a19.4 19.4 0 01-2.2 3.2M1 1l22 22M9.9 9.9a3 3 0 004.2 4.2"
  />
);
export const InfoIcon = (p: IconProps) => (
  <Icon {...p} path="M12 16v-4m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
);
export const ArrowRightIcon = (p: IconProps) => <Icon {...p} path="M5 12h14M13 6l6 6-6 6" />;
