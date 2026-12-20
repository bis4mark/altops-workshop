import { motion } from "framer-motion";
import { item } from "./ui/PageEnter";
import { Activity, Briefcase, Clock } from "lucide-react";
import PageHeader from "./ui/PageHeader";
import WoodBadge from "./ui/WoodBadge";
import { Bar, Countdown } from "./ui/widgets";
import { daysUntil, jobCode, money } from "../lib/format";

const activeStages = ["design", "milling", "assembly", "finishing"];

function todayLabel(settings) {
  const d = new Date();
  const day = d.toLocaleDateString("en-GB", { weekday: "long" }).toUpperCase();
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "long" }).toUpperCase();
  const city = (settings?.location || "").split(",")[0].trim().toUpperCase() || "KUMASI";
  return `${day}, ${date} · ${city}`;
}

export default function Dashboard({ jobs, lumber, capacity, settings, activity, onNewJob, onClockIn, onOpen, onView }) {
  const active = jobs.filter((j) => activeStages.includes(j.stage));
  const overdue = jobs.filter((j) => {
    const d = daysUntil(j.due);
    return d !== null && d < 0 && j.stage !== "delivery";
  });
  const pipeline = active.reduce((s, j) => s + (+j.price || 0), 0);
  const totalBilled = jobs.reduce((s, j) => s + (+j.price || 0), 0);
  const load = capacity ? Math.round((active.length / capacity) * 100) : 0;
  const benchHours = capacity ? `${active.length} of ${capacity} bays in use` : `${active.length} active`;

  // Activity-based deltas — count "added" events in past 7 days vs prior 7 days
  const now7 = Date.now();
  const weekAgo = now7 - 7 * 86400000;
  const twoWeeksAgo = weekAgo - 7 * 86400000;
  const addedThisWeek = (activity || []).filter((e) => e.at >= weekAgo && e.text?.includes("added")).length;
  const addedLastWeek = (activity || []).filter((e) => e.at >= twoWeeksAgo && e.at < weekAgo && e.text?.includes("added")).length;
  const jobDelta = addedThisWeek - addedLastWeek;

  // Collected this week vs last week (from job.payments[].at)
  const collectedThisWeek = jobs.reduce((s, j) => s + (j.payments || []).filter((p) => p.at >= weekAgo).reduce((a, p) => a + (+p.amount || 0), 0), 0);
  const collectedLastWeek = jobs.reduce((s, j) => s + (j.payments || []).filter((p) => p.at >= twoWeeksAgo && p.at < weekAgo).reduce((a, p) => a + (+p.amount || 0), 0), 0);
  const collectedDelta = collectedThisWeek - collectedLastWeek;

  const upcoming = [...jobs]
    .filter((j) => j.stage !== "delivery" && j.due)
    .sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999))
    .slice(0, 6);

  const recent = (activity || []).slice(0, 6);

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
      <div className="grid grid-cols-1 gap-3 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <motion.div variants={item} className="bg-paper border border-edge rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <span className="label">Active jobs</span>
            <Briefcase size={15} className="text-mute" />
          </div>
          <div className="mt-2 font-mono text-[32px] font-bold leading-none tabular-nums text-ink">
            {active.length}
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-mute">{jobs.length} commissions tracked</span>
            {jobDelta !== 0 && (
              <span className={`font-mono text-[10px] font-semibold ${jobDelta > 0 ? "text-clear" : "text-alert"}`}>
                {jobDelta > 0 ? "+" : ""}{jobDelta} this week
              </span>
            )}
          </div>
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
          {overdue.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1 border-t border-edge pt-2">
              {overdue.map((j) => (
                <li key={j.id}>
                  <button
                    onClick={() => onOpen(j)}
                    className="flex w-full items-center gap-2 rounded px-1 py-1 text-left hover:bg-raise/60 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-alert/60"
                  >
                    <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink">{j.title || "Untitled"}</span>
                    <span className="shrink-0 font-mono text-[10px] font-bold text-alert">{Math.abs(daysUntil(j.due))}d late</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        <motion.div variants={item} className="bg-paper border border-edge rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <span className="label">Pipeline value</span>
            <Activity size={15} className="text-mute" />
          </div>
          <div className="mt-2 font-mono text-[32px] font-bold leading-none tabular-nums text-ink">
            {money(pipeline)}
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-mute">Active work in progress</span>
            {addedThisWeek > 0 ? (
              <span className="font-mono text-[10px] font-semibold text-clear">+{addedThisWeek} job{addedThisWeek > 1 ? "s" : ""} this week</span>
            ) : (
              <span className="font-mono text-[10px] text-mute" title="Total billed">{money(totalBilled)} total</span>
            )}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-paper border border-edge rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <span className="label">Collected this week</span>
            <Activity size={15} className="text-clear" />
          </div>
          <div className="mt-2 font-mono text-[32px] font-bold leading-none tabular-nums text-ink">
            {money(collectedThisWeek)}
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-mute">Payments received last 7 days</span>
            {collectedDelta !== 0 && (
              <span className={`font-mono text-[10px] font-semibold ${collectedDelta > 0 ? "text-clear" : "text-alert"}`}>
                {collectedDelta > 0 ? "+" : ""}{money(collectedDelta)} vs last week
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* Capacity card — click navigates to Schedule */}
      <motion.div variants={item} className="mx-4 mt-3 lg:mx-6">
        <button
          onClick={() => onView?.("schedule")}
          aria-label="Go to labor and schedule view"
          className="w-full rounded-2xl border border-edge bg-paper p-4 text-left hover:border-clear/50 hover:bg-clear/5 active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clear/50"
        >
          <div className="flex items-baseline justify-between">
            <span className="label">Capacity</span>
            <span className="font-mono text-[28px] font-bold tabular-nums text-ink">{load}%</span>
          </div>
          <div className="mt-2.5">
            <Bar pct={load} tone={load >= 100 ? "bg-alert" : load >= 80 ? "bg-signal" : "bg-clear"} />
          </div>
          <div className="mt-1.5 text-xs text-mute">{benchHours} · tap to view schedule</div>
        </button>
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
            {recent.map((r, i) => {
              const ago = (() => {
                if (!r.at) return null;
                const mins = Math.floor((Date.now() - r.at) / 60000);
                if (mins < 1) return "just now";
                if (mins < 60) return `${mins}m ago`;
                const hrs = Math.floor(mins / 60);
                if (hrs < 24) return `${hrs}h ago`;
                return `${Math.floor(hrs / 24)}d ago`;
              })();
              return (
                <li key={r.id + i} className="flex items-start gap-2.5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.dot}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm text-ink">{r.text}</p>
                      {ago && <span className="shrink-0 font-mono text-[10px] text-mute">{ago}</span>}
                    </div>
                    {r.sub && <p className="text-[11px] text-mute">{r.sub}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  );
}
