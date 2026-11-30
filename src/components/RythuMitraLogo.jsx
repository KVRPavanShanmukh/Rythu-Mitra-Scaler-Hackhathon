/**
 * Custom Rythu Mitra Brand Logo (Harvest Sun, Terraced Fields & Twin Grain Leaf Emblem).
 */
export function RythuMitraLogo({ className = 'h-10 w-10', badge = false }) {
  const svg = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rm-bg-grad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E8E4A" />
          <stop offset="100%" stopColor="#12522B" />
        </linearGradient>
        <linearGradient id="rm-sun-grad" x1="32" y1="12" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#rm-bg-grad)" />
      <rect
        x="3.5"
        y="3.5"
        width="57"
        height="57"
        rx="14.5"
        stroke="#A7F3D0"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />

      {/* Rising harvest sun */}
      <circle cx="32" cy="24" r="10.5" fill="url(#rm-sun-grad)" />

      {/* Center grain stalk */}
      <path
        d="M32 45V18"
        stroke="#ECFDF5"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M32 23C28.5 22.5 26 19.8 25.5 16.5C29 16.8 31.6 19.3 32 23Z"
        fill="#FEF08A"
      />
      <path
        d="M32 23C35.5 22.5 38 19.8 38.5 16.5C35 16.8 32.4 19.3 32 23Z"
        fill="#FEF08A"
      />

      {/* Protective twin leaves */}
      <path
        d="M32 39C23 38.5 16.5 33 15 24.5C23 25 29.5 30 32 39Z"
        fill="#D1FAE5"
      />
      <path
        d="M32 39C41 38.5 47.5 33 49 24.5C41 25 34.5 30 32 39Z"
        fill="#A7F3D0"
      />

      {/* Terraced field horizon arcs */}
      <path
        d="M12 46.5C18.5 42.5 25.5 41 32 41C38.5 41 45.5 42.5 52 46.5"
        stroke="#ECFDF5"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M16 52C21.5 49 26.8 48 32 48C37.2 48 42.5 49 48 52"
        stroke="#6EE7B7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );

  if (!badge) return svg;

  return (
    <div className="inline-flex items-center justify-center shadow-sm">
      {svg}
    </div>
  );
}
