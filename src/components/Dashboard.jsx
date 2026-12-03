import { motion } from "framer-motion";
import { item } from "./ui/PageEnter";
import { AlertTriangle, ClipboardList, Clock, Hammer, Package, Plus } from "lucide-react";
import Ring from "./ui/Ring";
import { Stat } from "./ui/widgets";
import WoodBadge from "./ui/WoodBadge";
import { STAGE_KEYS } from "../lib/constants";
import { amountPaid, daysUntil, jobCode, money } from "../lib/format";

const activeStages = ["design", "milling", "assembly", "finishing"];

function buildAlerts(jobs, lumber) {
  const out = [];
  for (const j of jobs) {
    const d = daysUntil(j.due);
    if (d !== null && d < 0) out.push({ tone: "alert", job: j, text: `${jobCode(j)} ${j.client} — delivery ${Math.abs(d)}d overdue` });
    else if (d !== null && d <= 3 && j.stage !== "delivery") out.push({ tone: "warn", job: j, text: `${jobCode(j)} ${j.client} — due in ${d}d, still in ${j.stage}` });
    if (j.stage === "design" && !j.plan) out.push({ tone: "warn", job: j, text: `${jobCode(j)} — CAD / cut plan pending` });
    if (!j.estimate && +j.price === 0) out.push({ tone: "neutral", job: j, text: `${jobCode(j)} ${j.client} — no estimate on file` });
  }
  for (const l of lumber) {
    if (l.bf <= l.reorder) out.push({ tone: "alert", text: `Low stock — ${l.species} ${l.thickness} (${l.bf} bf left)` });
  }
  return out.slice(0, 7);
}

export default function Dashboard({ jobs, lumber, capacity, onNewJob, onClockIn, onOpen, onView }) {
  const active = jobs.filter((j) => activeStages.includes(j.stage));
  const ready = jobs.filter((j) => j.stage === "delivery").length;
  const load = capacity ? Math.round((active.length / capacity) * 100) : 0;
  const outstanding = jobs
    .filter((j) => j.stage !== "delivery")
    .reduce((s, j) => s + Math.max(0, (+j.price || 0) - amountPaid(j)), 0);
  const alerts = buildAlerts(jobs, lumber);
  const soon = [...active].sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999)).slice(0, 5);

  return (
    <motion.div
      className="grid grid-cols-1 gap-3 p-4 lg:grid-cols-4 lg:px-6"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
    >
      <motion.div variants={item}><Stat label="Active builds" value={active.length} hint={`${ready} ready to deliver`} icon={Hammer} tone="text-signal" /></motion.div>
      <motion.div variants={item}><Stat label="On the books" value={jobs.length} hint="commissions tracked" icon={ClipboardList} /></motion.div>
      <motion.div variants={item}><Stat label="Balance due" value={money(outstanding)} hint="across open jobs" icon={Package} /></motion.div>
      <motion.div variants={item} className="bg-panel border border-edge rounded-2xl flex items-center justify-center p-4">
        <Ring value={load} label="Shop floor" sub={`${active.length} / ${capacity} bays`} />
      </motion.div>

      <motion.div variants={item} className="bg-panel border border-edge rounded-2xl p-4 lg:col-span-2 lg:row-span-2">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle size={15} className="text-signal" />
          <span className="text-[10px] font-medium uppercase tracking-widest text-mute">Alert feed</span>
        </div>
        {alerts.length === 0 ? (
          <p className="py-8 text-center text-sm text-mute">All clear — no overdue jobs, no low stock.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {alerts.map((a, i) => (
              <li key={i}>
                <button
                  onClick={() => a.job && onOpen(a.job)}
                  disabled={!a.job}
                  className={`flex w-full items-start gap-2 rounded-lg border-l-2 bg-raise px-3 py-2 text-left text-sm ${
                    a.job ? "hover:bg-edge/40" : "cursor-default"
                  } ${a.tone === "alert" ? "border-alert" : a.tone === "warn" ? "border-signal" : "border-edge"}`}
                >
                  {(() => {
                    const sp = a.text.indexOf(" ");
                    const code = sp > -1 ? a.text.slice(0, sp) : a.text;
                    const rest = sp > -1 ? a.text.slice(sp) : "";
                    return (
                      <>
                        <span className="font-mono font-semibold text-ink shrink-0">{code}</span>
                        <span className="text-mute">{rest}</span>
                      </>
                    );
                  })()}
                </button>
              </li>
            ))}
          </ul>
        )}
      </motion.div>

      <motion.div variants={item} className="bg-panel border border-edge rounded-2xl p-4 lg:col-span-2">
        <span className="text-[10px] font-medium uppercase tracking-widest text-mute">Quick actions</span>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={onNewJob} className="flex items-center gap-2 bg-signal text-paper px-4 py-2 rounded-lg text-sm font-semibold hover:brightness-110 active:scale-[0.97] transition-all"><Plus size={15} /> Log new commission</button>
          <button onClick={onClockIn} className="flex items-center gap-2 bg-raise border border-edge px-4 py-2 rounded-lg text-sm font-semibold hover:bg-edge/50 active:scale-[0.97] transition-all"><Clock size={15} /> Clock-in</button>
          <button onClick={() => onView("pipeline")} className="flex items-center gap-2 bg-raise border border-edge px-4 py-2 rounded-lg text-sm font-semibold hover:bg-edge/50 active:scale-[0.97] transition-all">Open job pipeline</button>
          <button onClick={() => onView("financials")} className="flex items-center gap-2 bg-raise border border-edge px-4 py-2 rounded-lg text-sm font-semibold hover:bg-edge/50 active:scale-[0.97] transition-all">Build a quote</button>
        </div>
      </motion.div>

      <motion.div variants={item} className="bg-panel border border-edge rounded-2xl p-4 lg:col-span-2">
        <span className="text-[10px] font-medium uppercase tracking-widest text-mute">Closest deadlines</span>
        <ul className="mt-2 divide-y divide-edge">
          {soon.length === 0 && <li className="py-6 text-center text-sm text-mute">Nothing on the floor right now.</li>}
          {soon.map((j) => {
            const d = daysUntil(j.due);
            return (
              <li key={j.id}>
                <button onClick={() => onOpen(j)} className="flex w-full items-center gap-3 py-2 text-left hover:bg-raise transition-colors">
                  <WoodBadge species={j.species} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{j.title}</span>
                  <span className="font-mono text-[11px] text-mute">{STAGE_KEYS.indexOf(j.stage) + 1}/6</span>
                  <span className={`font-mono text-[11px] font-bold ${d < 0 ? "text-alert" : d <= 3 ? "text-signal" : "text-clear"}`}>
                    {d < 0 ? `${Math.abs(d)}d over` : d === 0 ? "today" : `${d}d`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </motion.div>
  );
}
