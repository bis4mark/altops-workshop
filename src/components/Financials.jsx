import { useState } from "react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import PageHeader from "./ui/PageHeader";
import { CheckCircle } from "lucide-react";
import { WOOD_TYPES } from "../lib/constants";
import { amountPaid, boardFeet, daysUntil, jobCode, money } from "../lib/format";
import { Field, inputCls } from "./primitives";
import { Empty } from "./ui/widgets";

const STAGE_SHARE = [
  ["Deposit", 0.4],
  ["Milestone", 0.8],
  ["Balance", 1],
];

function Row({ job, onOpen, onPay }) {
  const [amt, setAmt] = useState("");
  const price = +job.price || 0;
  const paid = Math.min(amountPaid(job), price || Infinity);
  const due = Math.max(0, price - paid);

  return (
    <li className="card p-3">
      <div className="flex items-center gap-2">
        <button onClick={() => onOpen(job)} className="min-w-0 flex-1 text-left hover:underline active:scale-[0.97] transition-transform focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded">
          <span className="font-mono text-[11px] text-mute">{jobCode(job)}</span>{" "}
          <span className="text-sm font-medium text-ink">{job.title || "Untitled"}</span>
        </button>
        <span className="font-mono text-sm text-ink">{money(price)}</span>
      </div>

      <div className="mt-2 flex gap-2">
        {STAGE_SHARE.map(([label, share], idx) => {
          const target = price * share;
          const prev = price * (share === 0.4 ? 0 : share === 0.8 ? 0.4 : 0.8);
          const pct = target > prev ? Math.min(100, Math.max(0, ((paid - prev) / (target - prev)) * 100)) : 0;
          const done = paid >= target - 0.5;
          // Find the payment that pushed us past this milestone
          let milestoneAt = null;
          if (done) {
            const payments = [...(job.payments || [])];
            if (idx === 0 && job.deposit) {
              // deposit field counts; use createdAt as approximation
              milestoneAt = job.createdAt || null;
            } else {
              let running = +job.deposit || 0;
              for (const p of payments) {
                running += +p.amount || 0;
                if (running >= target - 0.5) { milestoneAt = p.at; break; }
              }
            }
          }
          const ago = milestoneAt ? (() => {
            const mins = Math.floor((Date.now() - milestoneAt) / 60000);
            if (mins < 60) return `${mins}m ago`;
            const hrs = Math.floor(mins / 60);
            if (hrs < 24) return `${hrs}h ago`;
            return `${Math.floor(hrs / 24)}d ago`;
          })() : null;
          return (
            <div key={label} className="flex-1">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-mute">
                <span>{label}</span>
                <span>{done ? "paid" : money(Math.max(0, target - paid))}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-raise">
                <div className={`h-full rounded-full ${done ? "bg-ok" : "bg-amber"}`} style={{ width: `${pct}%` }} />
              </div>
              {ago && <div className="mt-0.5 font-mono text-[9px] text-mute">{ago}</div>}
            </div>
          );
        })}
      </div>

      {due > 0 && (
        <form
          className="mt-2 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onPay(job.id, amt);
            setAmt("");
          }}
        >
          <input
            type="number"
            min="0.01"
            max={due}
            step="0.01"
            value={amt}
            aria-label="Payment amount in cedis"
            onChange={(e) => setAmt(e.target.value)}
            placeholder={`Record payment (₵${due.toLocaleString()} due)`}
            className="w-full rounded-md border border-edge bg-paper px-2 py-1 text-xs focus-visible:border-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
          />
          <button type="submit" className="btn !py-1 !text-xs">Add</button>
        </form>
      )}
    </li>
  );
}

export default function Financials({ jobs, onOpen, onPay }) {
  const [dim, setDim] = useState(() => {
    try { return JSON.parse(localStorage.getItem("altops_bfq_dim") || "null") || { L: "2400", W: "600", t: "0.75", qty: "1" }; } catch { return { L: "2400", W: "600", t: "0.75", qty: "1" }; }
  });
  const [wood, setWood] = useState(() => {
    try { return localStorage.getItem("altops_bfq_wood") || WOOD_TYPES[0].name; } catch { return WOOD_TYPES[0].name; }
  });
  const saveBfq = (nextDim, nextWood) => {
    try { localStorage.setItem("altops_bfq_dim", JSON.stringify(nextDim)); localStorage.setItem("altops_bfq_wood", nextWood); } catch {}
  };
  const w = WOOD_TYPES.find((x) => x.name === wood) || WOOD_TYPES[0];
  const bf = boardFeet(+dim.L, +dim.W, +dim.t, +dim.qty || 1);
  const perSheet = (2440 / 25.4) * (1220 / 25.4) * (+dim.t) / 144;
  const sheets = Math.max(1, Math.ceil(bf / (perSheet || 1)));
  const cost = sheets * w.pricePerSheet;

  const [showPaid, setShowPaid] = useState(false);
  const open = jobs.filter((j) => amountPaid(j) < (+j.price || 0));
  const paid = jobs.filter((j) => +j.price > 0 && amountPaid(j) >= +j.price);

  // Jobs with an outstanding balance AND a past due date
  const overdueUnpaid = open.filter((j) => j.due && daysUntil(j.due) !== null && daysUntil(j.due) < 0 && +j.price > 0);
  const overdueTotal = overdueUnpaid.reduce((s, j) => s + (+j.price - amountPaid(j)), 0);

  const exportQuote = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const PW = doc.internal.pageSize.getWidth();   // 210
    const PH = doc.internal.pageSize.getHeight();  // 297
    const M = 18; // margin
    const C = M + 110; // right column x

    // jsPDF built-in Helvetica has no Unicode; use ASCII-safe currency prefix
    const fmt = (n) => `GHS ${Number(n || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const dateStr = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
    const quoteNo = `QT-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    /* ── Full amber header band ── */
    doc.setFillColor(217, 119, 6);
    doc.rect(0, 0, PW, 38, "F");

    // Company name in white
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text("ALTOPS FURNITURE ENTERPRISE", M, 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(254, 215, 170); // amber-200
    doc.text("Near Asafo Labour R.D, Kumasi, Ghana", M, 23);
    doc.text("+233 XX XXX XXXX  |  altops-workshop.vercel.app", M, 29);

    // Quote label top-right
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text("MATERIAL QUOTE", PW - M, 16, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(254, 215, 170);
    doc.text(quoteNo, PW - M, 23, { align: "right" });
    doc.text(dateStr, PW - M, 29, { align: "right" });

    /* ── Info row (grey band) ── */
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 38, PW, 22, "F");
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(0, 60, PW, 60);

    const infoItems = [
      ["Prepared by", "Altops Workshop"],
      ["Species", w.name],
      ["Valid for", "30 days"],
    ];
    infoItems.forEach(([label, value], i) => {
      const x = M + i * 60;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(label.toUpperCase(), x, 47);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(value, x, 55);
    });

    /* ── Section: Specification ── */
    let y = 74;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(217, 119, 6);
    doc.text("SPECIFICATION", M, y);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.4);
    doc.line(M, y + 2, PW - M, y + 2);

    y += 10;
    const specs = [
      ["Timber species", w.name],
      ["Piece dimensions", `${dim.L} x ${dim.W} mm @ ${dim.t} in thick`],
      ["Quantity", `${dim.qty} piece${dim.qty > 1 ? "s" : ""}`],
      ["Board feet (calculated)", `${bf} BF`],
      ["Standard sheets (8x4 ft)", `${sheets} sheet${sheets > 1 ? "s" : ""}`],
      ["Price per sheet", fmt(w.pricePerSheet)],
    ];

    specs.forEach(([label, value]) => {
      // alternating row tint
      const rowIdx = specs.indexOf(specs.find((s) => s[0] === label));
      if (rowIdx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(M, y - 4.5, PW - M * 2, 9, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(label, M + 2, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(value, C, y);
      y += 9;
    });

    /* ── Total block ── */
    y += 6;
    doc.setFillColor(217, 119, 6);
    doc.roundedRect(M, y, PW - M * 2, 24, 4, 4, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(254, 215, 170);
    doc.text("MATERIAL TOTAL (excl. labour)", M + 6, y + 9);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text(fmt(cost), PW - M - 6, y + 16, { align: "right" });

    /* ── Notes section ── */
    y += 34;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(217, 119, 6);
    doc.text("NOTES", M, y);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.4);
    doc.line(M, y + 2, PW - M, y + 2);

    y += 10;
    const notes = [
      "This quote covers material cost only. Labour and finishing charges are billed separately.",
      "Final sheet count may vary subject to grain direction and waste factor.",
      "Prices are based on current market rates and are subject to change after the validity period.",
    ];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    notes.forEach((line) => {
      doc.text(`- ${line}`, M + 2, y, { maxWidth: PW - M * 2 - 4 });
      y += 7;
    });

    /* ── Footer ── */
    doc.setFillColor(15, 23, 42);
    doc.rect(0, PH - 16, PW, 16, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Generated by Altops Workshop", M, PH - 7);
    doc.setTextColor(71, 85, 105);
    doc.text(quoteNo + "  |  " + dateStr, PW - M, PH - 7, { align: "right" });

    doc.save(`altops-quote-${quoteNo}.pdf`);
  };

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow="QUOTING & FINANCIALS" title="Quoting & Financials" />
      <PageEnter className="grid grid-cols-1 gap-3 px-4 pb-6 lg:grid-cols-3 lg:px-6">
      <PageItem className="lg:col-span-2"><div className="card p-4 h-full">
        <div className="flex items-center justify-between gap-3">
          <span className="label">Payment tracking</span>
          {paid.length > 0 && (
            <button
              onClick={() => setShowPaid((v) => !v)}
              className={`text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded ${showPaid ? "text-signal" : "text-mute hover:text-ink"}`}
            >
              {showPaid ? "Show unpaid" : `Show paid (${paid.length})`}
            </button>
          )}
        </div>
        {overdueUnpaid.length > 0 && !showPaid && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-alert/40 bg-alert/10 px-3 py-2 text-xs text-alert">
            <span className="font-semibold">{overdueUnpaid.length} overdue — {money(overdueTotal)} outstanding.</span>
            <span className="text-alert/70">Follow up with clients to clear balance.</span>
          </div>
        )}
        {showPaid ? (
          <ul className="mt-2 flex flex-col divide-y divide-edge">
            {paid.map((j) => (
              <li key={j.id} className="flex items-center gap-3 py-2.5">
                <CheckCircle size={13} className="shrink-0 text-clear" />
                <button onClick={() => onOpen(j)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-medium text-ink">{j.title || "Untitled"}</span>
                  <span className="text-[11px] text-mute">{j.client || "No client"}</span>
                </button>
                <span className="font-mono text-xs font-semibold text-clear">{money(+j.price)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {open.length === 0 && <li className="py-2"><Empty icon={CheckCircle} title="All jobs fully paid" hint="New commissions show up here once a price and payment are recorded." /></li>}
            {open.map((j) => (
              <Row key={j.id} job={j} onOpen={onOpen} onPay={onPay} />
            ))}
          </ul>
        )}
      </div></PageItem>

      <PageItem><div className="card p-4">
        <span className="label">Board-foot quote</span>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Length (mm)"><input className={inputCls} value={dim.L} onChange={(e) => { const n = { ...dim, L: e.target.value }; setDim(n); saveBfq(n, wood); }} /></Field>
          <Field label="Width (mm)"><input className={inputCls} value={dim.W} onChange={(e) => { const n = { ...dim, W: e.target.value }; setDim(n); saveBfq(n, wood); }} /></Field>
          <Field label="Thick. (in)"><input className={inputCls} value={dim.t} onChange={(e) => { const n = { ...dim, t: e.target.value }; setDim(n); saveBfq(n, wood); }} /></Field>
          <Field label="Quantity"><input className={inputCls} value={dim.qty} onChange={(e) => { const n = { ...dim, qty: e.target.value }; setDim(n); saveBfq(n, wood); }} /></Field>
          <Field label="Species" full>
            <select className={inputCls} value={wood} onChange={(e) => { setWood(e.target.value); saveBfq(dim, e.target.value); }}>
              {WOOD_TYPES.map((x) => <option key={x.name}>{x.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-3 rounded-md border border-amber/40 bg-amber/10 p-3">
          <div className="flex justify-between text-sm text-mute"><span>Board feet</span><span className="font-mono">{bf}</span></div>
          <div className="flex justify-between text-sm text-mute"><span>Sheets (8×4)</span><span className="font-mono">{sheets}</span></div>
          <div className="mt-1 flex justify-between border-t border-amber/40 pt-1 font-semibold text-ink">
            <span>Material</span><span className="font-mono">{money(cost)}</span>
          </div>
        </div>
        <button onClick={exportQuote} className="btn mt-3 w-full justify-center">Download quote</button>
      </div></PageItem>
      </PageEnter>
    </div>
  );
}
