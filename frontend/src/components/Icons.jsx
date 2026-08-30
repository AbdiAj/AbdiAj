/* Thin, uniform line icons drawn on a 24px grid to match the reference. */
const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false',
}

export const SearchIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="11" cy="11" r="6.4" />
    <path d="m16 16 4.4 4.4" />
  </svg>
)

export const HeartIcon = ({ filled = false, ...props }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'} {...props}>
    <path d="M12 20.2 4.6 12.9a4.4 4.4 0 0 1 0-6.3 4.5 4.5 0 0 1 6.4 0l1 1 1-1a4.5 4.5 0 0 1 6.4 0 4.4 4.4 0 0 1 0 6.3Z" />
  </svg>
)

export const BagIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4.6 7.8h14.8l-1.1 12.4H5.7Z" />
    <path d="M9 9.6V6.9a3 3 0 1 1 6 0v2.7" />
  </svg>
)

export const UserIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="8.4" r="3.6" />
    <path d="M4.8 20.2a7.4 7.4 0 0 1 14.4 0" />
  </svg>
)

export const ArrowIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4.5 12h15" />
    <path d="m13.4 5.9 6.1 6.1-6.1 6.1" />
  </svg>
)

export const ChevronIcon = (props) => (
  <svg {...base} strokeWidth={1.2} {...props}>
    <path d="m6.5 9.4 5.5 5.4 5.5-5.4" />
  </svg>
)

export const CloseIcon = (props) => (
  <svg {...base} {...props}>
    <path d="m6.4 6.4 11.2 11.2M17.6 6.4 6.4 17.6" />
  </svg>
)

export const MenuIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)

export const StarIcon = ({ fill = 1, ...props }) => (
  <svg {...base} strokeWidth={0} {...props} viewBox="0 0 20 20" fill="none">
    <defs>
      <linearGradient id={`star-${fill}`} x1="0" x2="1" y1="0" y2="0">
        <stop offset={`${fill * 100}%`} stopColor="currentColor" />
        <stop offset={`${fill * 100}%`} stopColor="transparent" />
      </linearGradient>
    </defs>
    <path
      d="M10 1.6 12.4 7l5.6.5-4.2 3.8 1.2 5.6L10 14l-5 2.9 1.2-5.6L2 7.5 7.6 7Z"
      fill={fill >= 1 ? 'currentColor' : `url(#star-${fill})`}
      stroke="currentColor"
      strokeWidth={fill >= 1 ? 0 : 0.9}
    />
  </svg>
)

export const WhatsAppIcon = (props) => (
  <svg {...base} strokeWidth={1.25} {...props}>
    <path d="M20.1 11.7a8 8 0 0 1-11.9 7l-4.3 1.2 1.2-4.2A8 8 0 1 1 20.1 11.7Z" />
    <path d="M9.2 8.7c.3-.1.6 0 .8.3l.7 1.2c.1.2.1.5-.1.7l-.4.5c-.1.2-.2.4 0 .6a6 6 0 0 0 2 2c.2.1.4 0 .6-.1l.5-.5c.2-.2.5-.2.7-.1l1.2.7c.3.2.4.5.3.8a2 2 0 0 1-2.6 1.1 8.9 8.9 0 0 1-4.9-4.9 2 2 0 0 1 1.2-2.3Z" />
  </svg>
)

export const StoreIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4 9.4V19h16V9.4" />
    <path d="M3.2 9.4 5 5h14l1.8 4.4a2.6 2.6 0 0 1-4.7 1.6 2.6 2.6 0 0 1-4.1 0 2.6 2.6 0 0 1-4.1 0 2.6 2.6 0 0 1-4.7-1.6Z" />
  </svg>
)

export const ReturnsIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4.2 11.4a7.9 7.9 0 0 1 13.4-4.3l2.2 2.1" />
    <path d="M19.8 12.6a7.9 7.9 0 0 1-13.4 4.3l-2.2-2.1" />
    <path d="M20.2 4.7v4.5h-4.5M3.8 19.3v-4.5h4.5" />
  </svg>
)

export const GiftIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M3.8 9.6h16.4v3.1H3.8zM5.2 12.7h13.6V20H5.2zM12 9.6V20" />
    <path d="M12 9.6S10.6 4 8.2 4a2.1 2.1 0 0 0 0 5.6ZM12 9.6S13.4 4 15.8 4a2.1 2.1 0 0 1 0 5.6Z" />
  </svg>
)

export const LockIcon = (props) => (
  <svg {...base} {...props}>
    <rect x="4.6" y="10.4" width="14.8" height="9.4" rx="1.6" />
    <path d="M8.2 10.4V7.8a3.8 3.8 0 1 1 7.6 0v2.6" />
  </svg>
)

export const SERVICE_ICONS = {
  store: StoreIcon,
  returns: ReturnsIcon,
  gift: GiftIcon,
  secure: LockIcon,
  shipping: ReturnsIcon,
}

export const InstagramIcon = (props) => (
  <svg {...base} width={15} height={15} {...props}>
    <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.6" />
    <circle cx="12" cy="12" r="3.9" />
    <circle cx="16.9" cy="7.1" r="0.9" fill="currentColor" />
  </svg>
)

export const FacebookIcon = (props) => (
  <svg {...base} width={15} height={15} {...props}>
    <path d="M14.6 8.2h2.2V5.1h-2.4c-2.2 0-3.6 1.4-3.6 3.7v1.7H8.4v3.1h2.4v7h3.2v-7h2.4l.4-3.1h-2.8V9.3c0-.7.3-1.1 1.1-1.1Z" />
  </svg>
)

export const PinterestIcon = (props) => (
  <svg {...base} width={15} height={15} {...props}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M10.4 20.1c.7-2.6 1.8-6.6 1.8-6.6a2.7 2.7 0 0 1-.3-1.2c0-1.2.7-2 1.5-2s1.2.6 1.2 1.4c0 .9-.6 2.2-.9 3.4a1.7 1.7 0 0 0 1.7 2.1c2 0 3.4-2.6 3.4-5.1 0-2.6-1.8-4.4-4.5-4.4a4.9 4.9 0 0 0-5 4.9 3 3 0 0 0 .8 2.1" />
  </svg>
)

export const YoutubeIcon = (props) => (
  <svg {...base} width={15} height={15} {...props}>
    <rect x="3" y="6.2" width="18" height="11.6" rx="3.2" />
    <path d="m10.4 9.6 4.6 2.4-4.6 2.4Z" />
  </svg>
)
