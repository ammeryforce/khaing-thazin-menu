import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number | undefined) => ({ width: size ?? 20, height: size ?? 20, viewBox: "0 0 24 24", fill: "none", xmlns: "http://www.w3.org/2000/svg" });

export function ArrowIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="M5 12h14m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
export function SearchIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8"/><path d="m20 20-4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>; }
export function CartIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="M3 4h2l1.6 9.1a2 2 0 0 0 2 1.7h7.8a2 2 0 0 0 2-1.6L20 7H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="9" cy="19" r="1.25" fill="currentColor"/><circle cx="17" cy="19" r="1.25" fill="currentColor"/></svg>; }
export function ClockIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
export function BellIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 8h18c0-1-3-1-3-8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>; }
export function ChevronDownIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
export function PlusIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>; }
export function MinusIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>; }
export function CheckIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><path d="m5 12.5 4.3 4.3L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
export function MoreIcon({ size, ...props }: IconProps) { return <svg {...base(size)} {...props}><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>; }

export type NavIconName = "overview" | "orders" | "menu" | "calendar" | "staff" | "tables" | "reports" | "settings" | "logout";

export function NavIcon({ name, size = 19, ...props }: IconProps & { name: NavIconName }) {
  const common = { stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg {...base(size)} {...props}>
      {name === "overview" && <><rect x="3" y="3" width="7" height="7" rx="2" {...common}/><rect x="14" y="3" width="7" height="7" rx="2" {...common}/><rect x="3" y="14" width="7" height="7" rx="2" {...common}/><rect x="14" y="14" width="7" height="7" rx="2" {...common}/></>}
      {name === "orders" && <><path d="M7 4h10v16H7z" {...common}/><path d="M9 2h6v4H9zM10 10h4M10 14h4" {...common}/></>}
      {name === "menu" && <><path d="M5 3v8M3 3v4a2 2 0 0 0 4 0V3M5 11v10M15 3c-2 2-2 7 1 9v9M16 12h3V3c-1.2 0-2.2.2-3 .7" {...common}/></>}
      {name === "calendar" && <><rect x="3" y="5" width="18" height="16" rx="2" {...common}/><path d="M7 3v4M17 3v4M3 10h18M8 14h3M14 14h2M8 17h2" {...common}/></>}
      {name === "staff" && <><circle cx="9" cy="8" r="3" {...common}/><circle cx="17" cy="9" r="2.5" {...common}/><path d="M3.5 20c.3-4 2.2-6 5.5-6s5.2 2 5.5 6M14.5 15c3.5-.7 5.7 1 6 5" {...common}/></>}
      {name === "tables" && <><path d="M4 7h16M6 7v10M18 7v10M3 17h18M8 17v4M16 17v4" {...common}/></>}
      {name === "reports" && <><path d="M4 20V10M10 20V4M16 20v-7M22 20V7" {...common}/></>}
      {name === "settings" && <><circle cx="12" cy="12" r="3" {...common}/><path d="M19 13.5v-3l-2-.7-.6-1.4.9-1.9-2.1-2.1-1.9.9-1.4-.6L10.5 3h-3l-.7 2-1.4.6-1.9-.9-2.1 2.1.9 1.9-.6 1.4-2 .7v3l2 .7.6 1.4-.9 1.9 2.1 2.1 1.9-.9 1.4.6.7 2h3l.7-2 1.4-.6 1.9.9 2.1-2.1-.9-1.9.6-1.4 2-.7Z" transform="translate(1.25 -.25) scale(.9)" {...common}/></>}
      {name === "logout" && <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" {...common}/></>}
    </svg>
  );
}
