import { useState } from "react";
import { CABINET_TYPES, TYPE_TO_CAB, WOOD_TYPES } from "../../lib/constants";
import { money } from "../../lib/format";
import { Field, inputCls } from "../primitives";
import EstimateInvoice from "./EstimateInvoice";
import { ClipboardCheck, Copy } from "lucide-react";

export default function EstimatePanel({ j, patch, settings }) {
  const seed = j.estimate;
  const initCab =
    CABINET_TYPES.find((c) => c.name === (seed ? seed.cabinetType : TYPE_TO_CAB[j.type])) ||
    CABINET_TYPES[0];

  const [cab, setCab] = useState(initCab);
  const [qty, setQty] = useState(seed ? seed.qty : 1);
  const [wood, setWood] = useState(
    WOOD_TYPES.find((w) => w.name === (seed && seed.woodType)) || WOOD_TYPES[0],
  );
  const [sheets, setSheets] = useState(seed ? seed.sheets : initCab.sheetsNeeded);
  const [machine, setMachine] = useState(seed ? seed.machine : initCab.machineBase);
  const [fittings, setFittings] = useState(seed ? seed.fittings : initCab.fittingsBase);
  const [marble, setMarble] = useState(seed ? seed.marble : initCab.marbleBase);
  const [tt, setTt] = useState(seed ? seed.tt : 500);
  const [labour, setLabour] = useState(seed ? seed.labour : 9000);
  const [advance, setAdvance] = useState(seed ? seed.advance : +j.deposit || 0);
  const [invoice, setInvoice] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAsText = () => {
    const lines = [
      `Estimate — ${j.title || "Untitled"} (${j.client || "No client"})`,
      `Cabinet type: ${cab.name}  ×${qty}  |  Wood: ${wood.name}`,
      ``,
      ...rows.map(([label, val]) => `  ${label.padEnd(26)} ${money(+val)}`),
      `  ${"─".repeat(38)}`,
      `  ${"Grand total".padEnd(26)} ${money(subtotal)}`,
      ...(+advance > 0 ? [`  ${"Advance paid".padEnd(26)} ${money(+advance)}`, `  ${"Balance due".padEnd(26)} ${money(balance)}`] : []),
    ].join("\n");
    navigator.clipboard.writeText(lines).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const applyCab = (name) => {
    const c = CABINET_TYPES.find((x) => x.name === name);
    setCab(c);
    if (c.name !== "Custom (Manual Entry)") {
      setSheets(c.sheetsNeeded * qty);
      setMachine(c.machineBase * qty);
      setFittings(c.fittingsBase * qty);
      setMarble(c.marbleBase * qty);
    }
  };
  const applyQty = (value) => {
    const n = Math.max(1, parseInt(value, 10) || 1);
    setQty(n);
    if (cab.name !== "Custom (Manual Entry)") {
      setSheets(cab.sheetsNeeded * n);
      setMachine(cab.machineBase * n);
      setFittings(cab.fittingsBase * n);
      setMarble(cab.marbleBase * n);
    }
  };

  const woodCost = +sheets * wood.pricePerSheet;
  const subtotal = woodCost + +machine + +fittings + +marble + +tt + +labour;
  const balance = subtotal - +advance;
  const today = new Date()
    .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();

  const estimate = () => ({
    cabinetType: cab.name, qty, woodType: wood.name, pricePerSheet: wood.pricePerSheet,
    sheets: +sheets, machine: +machine, fittings: +fittings, marble: +marble,
    tt: +tt, labour: +labour, advance: +advance, subtotal, balance,
  });

  const rows = [["Wood material cost", woodCost], ["Machine charges", machine], ["Fittings/accessories", fittings], ["Marble and fabrication", marble], ["T and T", tt], ["Labour charge", labour]];

  return (
    <div>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <Field label="Project / cabinet type" full>
          <select className={inputCls} value={cab.name} onChange={(e) => applyCab(e.target.value)}>
            {CABINET_TYPES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Quantity">
          <input type="number" min="1" className={inputCls} value={qty} onChange={(e) => applyQty(e.target.value)} />
        </Field>
        <Field label="Wood type">
          <select className={inputCls} value={wood.name} onChange={(e) => setWood(WOOD_TYPES.find((w) => w.name === e.target.value))}>
            {WOOD_TYPES.map((w) => <option key={w.name}>{w.name}</option>)}
          </select>
        </Field>
        <Field label={`Sheets (× ${money(wood.pricePerSheet)})`}>
          <input type="number" className={inputCls} value={sheets} onChange={(e) => setSheets(e.target.value)} />
        </Field>
        <Field label="Machine charges (₵)">
          <input type="number" className={inputCls} value={machine} onChange={(e) => setMachine(e.target.value)} />
        </Field>
        <Field label="Fittings (₵)">
          <input type="number" className={inputCls} value={fittings} onChange={(e) => setFittings(e.target.value)} />
        </Field>
        <Field label="Marble & fabrication (₵)">
          <input type="number" className={inputCls} value={marble} onChange={(e) => setMarble(e.target.value)} />
        </Field>
        <Field label="T and T (₵)">
          <input type="number" className={inputCls} value={tt} onChange={(e) => setTt(e.target.value)} />
        </Field>
        <Field label="Labour (₵)">
          <input type="number" className={inputCls} value={labour} onChange={(e) => setLabour(e.target.value)} />
        </Field>
        <Field label="Advance paid (₵)">
          <input type="number" className={inputCls} value={advance} onChange={(e) => setAdvance(e.target.value)} />
        </Field>
      </div>

      <div className="mt-3.5 rounded-[10px] border border-amber/50 bg-amber/10 p-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between text-sm text-ink">
          <span>Wood material</span><span>{money(woodCost)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between text-sm text-ink">
          <span>Other charges</span><span>{money(subtotal - woodCost)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-amber pt-2 text-lg font-extrabold text-ink">
          <span>Grand total</span><span>{money(subtotal)}</span>
        </div>
        {+advance > 0 && (
          <div className={`mt-1 flex items-center justify-between text-sm ${balance < 0 ? "text-alert" : "text-ok"}`}>
            <span>Balance B/Forward</span><span>{money(balance)}</span>
          </div>
        )}
      </div>

      <div className="no-print mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => patch({ price: String(subtotal), deposit: String(advance), estimate: estimate() })}
          className="rounded-lg bg-ink px-4 py-2.5 font-semibold text-white transition-[filter,transform] hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
        >
          Apply price to job
        </button>
        <button
          onClick={() => patch({ estimate: estimate() })}
          className="rounded-lg border border-amber px-4 py-2.5 font-semibold text-signal transition-colors active:scale-[0.97] hover:bg-amber/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
        >
          Save estimate
        </button>
        <button
          onClick={copyAsText}
          className="flex items-center gap-1.5 rounded-lg border border-edge px-4 py-2.5 font-semibold text-mute transition-colors hover:text-ink active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
          title="Copy estimate breakdown as plain text — paste into WhatsApp or a quote doc"
        >
          {copied ? <><ClipboardCheck size={14} className="text-clear" /> Copied!</> : <><Copy size={14} /> Copy estimate</>}
        </button>
        <button
          onClick={() => setInvoice((v) => !v)}
          className="rounded-lg bg-amber px-4 py-2.5 font-bold text-ink transition-[filter,transform] hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
        >
          {invoice ? "Hide invoice" : "Generate invoice"}
        </button>
      </div>

      {invoice && (
        <EstimateInvoice
          j={j} settings={settings} today={today} cab={cab} qty={qty}
          rows={rows} subtotal={subtotal} advance={advance} balance={balance}
        />
      )}
    </div>
  );
}
