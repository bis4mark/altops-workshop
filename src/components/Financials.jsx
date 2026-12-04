import { useState } from "react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import PageHeader from "./ui/PageHeader";
import { CheckCircle } from "lucide-react";
import { WOOD_TYPES } from "../lib/constants";
import { amountPaid, boardFeet, jobCode, money } from "../lib/format";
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
        {STAGE_SHARE.map(([label, share]) => {
          const target = price * share;
          const prev = price * (share === 0.4 ? 0 : share === 0.8 ? 0.4 : 0.8);
          const pct = target > prev ? Math.min(100, Math.max(0, ((paid - prev) / (target - prev)) * 100)) : 0;
          const done = paid >= target - 0.5;
          return (
            <div key={label} className="flex-1">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-mute">
                <span>{label}</span>
                <span>{done ? "paid" : money(Math.max(0, target - paid))}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-raise">
                <div className={`h-full rounded-full ${done ? "bg-ok" : "bg-amber"}`} style={{ width: `${pct}%` }} />
              </div>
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
  const [dim, setDim] = useState({ L: "2400", W: "600", t: "0.75", qty: "1" });
  const [wood, setWood] = useState(WOOD_TYPES[0].name);
  const w = WOOD_TYPES.find((x) => x.name === wood) || WOOD_TYPES[0];
  const bf = boardFeet(+dim.L, +dim.W, +dim.t, +dim.qty || 1);
  const perSheet = (2440 / 25.4) * (1220 / 25.4) * (+dim.t) / 144;
  const sheets = Math.max(1, Math.ceil(bf / (perSheet || 1)));
  const cost = sheets * w.pricePerSheet;

  const open = jobs.filter((j) => amountPaid(j) < (+j.price || 0));

  const exportQuote = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const dateStr = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

    // Amber accent bar
    doc.setFillColor(217, 119, 6);
    doc.rect(0, 0, W, 8, "F");

    // Company name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(28, 25, 23);
    doc.text("ALTOPS FURNITURE ENTERPRISE", 15, 22);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Near Asafo Labour R.D, Kumasi, Ghana", 15, 29);
    doc.text(dateStr, W - 15, 29, { align: "right" });

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(28, 25, 23);
    doc.text("MATERIAL QUOTE", 15, 42);

    // Divider
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.5);
    doc.line(15, 45, W - 15, 45);

    // Specs table
    const rows = [
      ["Species", w.name],
      ["Dimensions", `${dim.L} × ${dim.W} mm @ ${dim.t}" thick`],
      ["Quantity", String(dim.qty)],
      ["Board feet", String(bf)],
      ["Sheets (8×4 ft)", `${sheets} @ ${money(w.pricePerSheet)} each`],
    ];
    let y = 55;
    doc.setFontSize(9);
    rows.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(100, 116, 139);
      doc.text(label.toUpperCase(), 15, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(28, 25, 23);
      doc.text(value, 75, y);
      y += 8;
    });

    // Total box
    y += 4;
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(15, y, W - 30, 18, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(146, 64, 14);
    doc.text("MATERIAL TOTAL", 22, y + 7);
    doc.setFontSize(14);
    doc.setTextColor(28, 25, 23);
    doc.text(money(cost), W - 22, y + 11, { align: "right" });

    // Footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text("Generated by Altops Workshop · altops-workshop.vercel.app", 15, 285);
    doc.text("This quote covers material cost only. Labour charges are separate.", W - 15, 285, { align: "right" });

    doc.save(`altops-quote-${Date.now()}.pdf`);
  };

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow="QUOTING & FINANCIALS" title="Quoting & Financials" />
      <PageEnter className="grid grid-cols-1 gap-3 px-4 pb-6 lg:grid-cols-3 lg:px-6">
      <PageItem className="lg:col-span-2"><div className="card p-4 h-full">
        <span className="label">Payment tracking</span>
        <ul className="mt-2 flex flex-col gap-2">
          {open.length === 0 && <li className="py-2"><Empty icon={CheckCircle} title="All jobs fully paid" hint="New commissions show up here once a price and payment are recorded." /></li>}
          {open.map((j) => (
            <Row key={j.id} job={j} onOpen={onOpen} onPay={onPay} />
          ))}
        </ul>
      </div></PageItem>

      <PageItem><div className="card p-4">
        <span className="label">Board-foot quote</span>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Length (mm)"><input className={inputCls} value={dim.L} onChange={(e) => setDim({ ...dim, L: e.target.value })} /></Field>
          <Field label="Width (mm)"><input className={inputCls} value={dim.W} onChange={(e) => setDim({ ...dim, W: e.target.value })} /></Field>
          <Field label="Thick. (in)"><input className={inputCls} value={dim.t} onChange={(e) => setDim({ ...dim, t: e.target.value })} /></Field>
          <Field label="Quantity"><input className={inputCls} value={dim.qty} onChange={(e) => setDim({ ...dim, qty: e.target.value })} /></Field>
          <Field label="Species" full>
            <select className={inputCls} value={wood} onChange={(e) => setWood(e.target.value)}>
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
