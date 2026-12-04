import { MapPin, Menu } from "lucide-react";
import ThemeToggle from "./ui/ThemeToggle";

const PAGE_LABELS = {
  dashboard: "Dashboard",
  pipeline: "Job Pipeline",
  inventory: "Lumber & Hardware",
  locker: "Workshop Locker",
  schedule: "Labor & Schedule",
  financials: "Quoting & Financials",
};

export default function Topbar({ view, onMenu, theme, onTheme, location }) {
  const page = PAGE_LABELS[view] || "Altops Workshop";
  return (
    <header className="flex h-11 items-center justify-between border-b border-edge bg-paper px-4 lg:px-6">
      <div className="flex items-center gap-2">
        <button onClick={onMenu} aria-label="Open menu" className="btn !p-1.5 lg:hidden">
          <Menu size={15} />
        </button>
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-mute">
          ALTOPS WORKSHOP
        </span>
        <span className="text-mute/50">/</span>
        <span className="font-mono text-xs font-medium uppercase tracking-widest text-ink/70">
          {page}
        </span>
      </div>
      <div className="flex items-center gap-3">
        {location && (
          <span className="hidden items-center gap-1 font-mono text-[11px] text-mute sm:flex">
            <MapPin size={11} />
            {location}
          </span>
        )}
        <ThemeToggle theme={theme} onChange={onTheme} />
      </div>
    </header>
  );
}
