import { motion } from "framer-motion";
import { item } from "./ui/PageEnter";
import { Activity, Briefcase, Clock } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import WoodBadge from "./ui/WoodBadge";
import { Bar, Countdown } from "./ui/widgets";
import { STAGE_KEYS } from "../lib/constants";
import { daysUntil, jobCode, money } from "../lib/format";

const activeStages = ["design", "milling", "assembly", "finishing"];

function todayLabel(settings) {
  const d = new Date();
  const day = d.toLocaleDateString("en-GB", { weekday: "long" }).toUpperCase();
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "long" }).toUpperCase();
  const city = (settings?.location || "").split(",")[0].trim().toUpperCase() || "KUMASI";
  return `${day}, ${date} · ${city}`;
}

export default function Dashboard({ jobs, lumber, capacity, settings, onNewJob, onClockIn, onOpen, onView }) {
  const active = jobs.filter((j) => activeStages.includes(j.stage));
  const overdue = jobs.filter((j) => {
    const d = daysUntil(j.due);
    return d !== null && d < 0 && j.stage !== "delivery";
  });
  const revenue = jobs.reduce((s, j) => s + (+j.price || 0), 0);
  const load = capacity ? Math.round((active.length / capacity) * 100) : 0;
  const benchHours = capacity ? `${active.length} of ${capacity} bays in use` : `${active.length} active`;

  const upcoming = [...jobs]
    .filter((j) => j.stage !== "delivery" && j.due)
    .sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999))
    .slice(0, 6);

  // Synthetic activity — derived from job state sorted by createdAt desc
  const recent = [...jobs]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 6)
    .map((j) => ({
      id: j.id,
      text: `${jobCode(j)} moved to ${STAGE_KEYS.indexOf(j.stage) >= 0 ? j.stage.replace(/^./, c => c.toUpperCase()) : "deposit"}`,
      sub: j.client || "",
      dot: "bg-signal",
    }));

  return (
    <motion.div
      className="flex flex-col"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.05 } } }}
    >
      <PageHeader eyebrow="WORKSHOP OVERVIEW" title="Workshop overview" action="New commission" onAction={onNewJob}>
        <p className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-signal/80">
          {todayLabel(settings)}
        </p>
      </PageHeader>

      {/* 3 stat cards */}
      <div className="grid grid-cols-1 gap-3 px-4 sm:grid-cols-3 lg:px-6">
        <motion.div variants={item} className="bg-paper border border-edge rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <span className="label">Active jobs</span>
            <Briefcase size={15} className="text-mute" />
          </div>
          <div className="mt-2 font-mono text-[32px] font-bold leading-none tabular-nums text-ink">
            {active.length}
          </div>
          <div className="mt-1.5 text-xs font-medium text-mute">{jobs.length} commissions tracked</div>
        </motion.div>

        <motion.div variants={item} className="bg-paper border border-edge rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <span className="label">Overdue</span>
            <Clock size={15} className="text-alert" />
          </div>
          <div className={`mt-2 font-mono text-[32px] font-bold leading-none tabular-nums ${overdue.length > 0 ? "text-alert" : "text-ink"}`}>
            {overdue.length}
          </div>
          <div className="mt-1.5 text-xs font-medium text-mute">
            {overdue.length > 0 ? "Needs attention" : "All deliveries on track"}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-paper border border-edge rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <span className="label">Revenue</span>
            <Activity size={15} className="text-mute" />
          </div>
          <div className="mt-2 font-mono text-[32px] font-bold leading-none tabular-nums text-ink">
            {money(revenue)}
          </div>
          <div className="mt-1.5 text-xs font-medium text-clear">Total value on the books</div>
        </motion.div>
      </div>

      {/* Capacity card */}
      <motion.div variants={item} className="mx-4 mt-3 rounded-2xl border border-edge bg-paper p-4 lg:mx-6">
        <div className="flex items-baseline justify-between">
          <span className="label">Capacity</span>
          <span className="font-mono text-[28px] font-bold tabular-nums text-ink">{load}%</span>
        </div>
        <div className="mt-2.5">
          <Bar pct={load} tone={load >= 100 ? "bg-alert" : load >= 80 ? "bg-signal" : "bg-clear"} />
        </div>
        <div className="mt-1.5 text-xs text-mute">{benchHours}</div>
      </motion.div>

      {/* Two-column bottom */}
      <div className="mt-3 grid grid-cols-1 gap-3 px-4 pb-6 lg:grid-cols-2 lg:px-6">
        {/* Upcoming deadlines */}
        <motion.div variants={item} className="rounded-2xl border border-edge bg-paper p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="label">Upcoming deadlines</span>
            <span className="font-mono text-[11px] font-bold text-mute">{upcoming.length.toString().padStart(2, "0")}</span>
          </div>
          <ul className="divide-y divide-edge">
            {upcoming.length === 0 && (
              <li className="py-6 text-center text-sm text-mute">Nothing on the floor right now.</li>
            )}
            {upcoming.map((j) => (
              <li key={j.id}>
                <button
                  onClick={() => onOpen(j)}
                  className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-raise/50 transition-colors rounded-md px-1"
                >
                  <span className="font-mono text-[11px] font-semibold text-mute shrink-0">{jobCode(j)}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{j.title}</span>
                  <WoodBadge species={j.species} size="dot" />
                  <Countdown days={daysUntil(j.due)} />
                </button>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Recent activity */}
        <motion.div variants={item} className="rounded-2xl border border-edge bg-paper p-4">
          <div className="mb-3 flex items-center gap-2">
            <Activity size={13} className="text-mute" />
            <span className="label">Recent activity</span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {recent.length === 0 && (
              <li className="py-6 text-center text-sm text-mute">Log a job and activity shows up here.</li>
            )}
            {recent.map((r, i) => (
              <li key={r.id + i} className="flex items-start gap-2.5">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.dot}`} />
                <div className="min-w-0">
                  <p className="text-sm text-ink">{r.text}</p>
                  {r.sub && <p className="text-[11px] text-mute">{r.sub}</p>}
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  );
}
