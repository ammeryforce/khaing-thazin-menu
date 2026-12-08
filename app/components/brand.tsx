import Link from "next/link";

export function Brand({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="SmartDine home">
      <span className={`grid shrink-0 place-items-center rounded-full font-black ${compact ? "h-9 w-9 text-[11px]" : "h-11 w-11 text-xs"} ${light ? "bg-[#f2e7d6] text-[#183b2a]" : "bg-[#183b2a] text-[#e0bc7b]"}`}>
        SD
      </span>
      <span className="min-w-0">
        <span className={`block truncate font-black tracking-[-0.025em] ${compact ? "text-sm" : "text-base"} ${light ? "text-white" : "text-[#183b2a]"}`}>SmartDine</span>
        <span className={`block truncate text-[9px] font-bold uppercase tracking-[0.17em] ${light ? "text-white/55" : "text-[#7e887f]"}`}>Khaing Thazin</span>
      </span>
    </Link>
  );
}

export function Avatar({ initials, tone = "green" }: { initials: string; tone?: "green" | "gold" | "cream" }) {
  const tones = {
    green: "bg-[#dfe9e1] text-[#183b2a]",
    gold: "bg-[#f1dfbd] text-[#725323]",
    cream: "bg-white/10 text-white",
  };
  return <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-black ${tones[tone]}`}>{initials}</span>;
}
