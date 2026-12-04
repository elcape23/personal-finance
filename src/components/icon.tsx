const PATHS = {
  groceries: "M3 4h2l2.5 11h10L20 8H6.5M9 20h.01M17 20h.01",
  food: "M7 3v18M4 3v5a3 3 0 0 0 6 0V3M18 21V3c-2.5 1-4 4-4 8h4",
  transport: "M5 16v-5l2-5h10l2 5v5M3 11h18M5 16h14M6 16v3M18 16v3M8 13.5h.01M16 13.5h.01",
  baby: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  home: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5",
  subs: "M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
  flame: "M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 2 3 1-2 1-5 1-7z",
  bank: "M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18",
  cash: "M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M6 12h.01M18 12h.01",
  wallet: "M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11M16 13.5h.01",
  dollar: "M12 3v18M16.5 7.5C16 6 14.5 5 12 5S7.5 6.2 7.5 8s2 2.6 4.5 3.2 4.5 1.4 4.5 3.3-2 3-4.5 3-4.3-1-4.7-2.5",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  back: "M15 4l-8 8 8 8",
  chevron: "M9 5l7 7-7 7",
  check: "M4 12l5 5L20 6",
  upDown: "M8 9l4-4 4 4M8 15l4 4 4-4",
  close: "M5 5l14 14M19 5L5 19",
  plus: "M12 4v16M4 12h16",
  tabHome: "M12 3.5l8.5 7.5v8.5h-6v-6h-5v6h-6V11z",
  tabSpending: "M4.5 13h2.5v7H4.5zM10.75 4h2.5v16h-2.5zM17 9h2.5v11H17z",
  tabAccount: "M12 4a3.75 3.75 0 1 0 0 7.5a3.75 3.75 0 1 0 0-7.5M4.5 20c0-3.5 3.3-5.5 7.5-5.5s7.5 2 7.5 5.5z",
  chart: "M6 20V10M12 20V4M18 20v-7",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, weight = 2, filled = false, className }: { name: IconName; size?: number; weight?: number; filled?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className ?? ""}`}>
      <path d={PATHS[name]} />
    </svg>
  );
}

const TILE_SIZES = {
  row: ["size-11 rounded-[11px]", 24],
  title: ["size-15 rounded-[15px]", 30],
  shelf: ["size-21 rounded-[20px]", 40],
  large: ["size-20 rounded-[20px]", 38],
} as const;

/** White icon on a coloured rounded square. */
export function Tile({ icon, color, size = "row" }: { icon: IconName; color: string; size?: keyof typeof TILE_SIZES }) {
  const [className, iconSize] = TILE_SIZES[size];
  return (
    <span className={`flex shrink-0 items-center justify-center text-white ${className}`} style={{ background: color }}>
      <Icon name={icon} size={iconSize} />
    </span>
  );
}
