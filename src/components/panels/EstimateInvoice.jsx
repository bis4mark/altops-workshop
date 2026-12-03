const ith = "border border-[#bbb] px-2.5 py-2 text-center text-xs";
const itd = "border border-[#ddd] px-2.5 py-1.5 text-center text-xs";
const num = (n) => Number(n).toLocaleString("en-GH", { minimumFractionDigits: 2 });

export default function EstimateInvoice({ j, settings, today, cab, qty, rows, subtotal, advance, balance }) {
  return (
    <div className="mt-3.5 rounded-lg border border-edge bg-white px-6 py-7 text-black">
      <div className="mb-3 border-b-2 border-black pb-3 text-center">
        <div className="text-xl font-bold tracking-wide">{settings.business.toUpperCase()}</div>
        <div className="mt-1 text-xs">TEL: {settings.phone} &nbsp;|&nbsp; {settings.location}</div>
        <div className="mt-1.5 text-[13px] font-bold">INVOICE</div>
      </div>
      <div className="text-xs"><b>DATE:</b> {today}</div>
      <div className="text-xs"><b>CLIENT:</b> {j.client || "—"}</div>
      <div className="mb-3 text-xs">
        <b>PROJECT:</b> {qty > 1 ? `${qty}× ` : ""}
        {cab.name.replace("Custom (Manual Entry)", "Custom project")}
      </div>
      <table className="w-full border-collapse text-[13px]" aria-label="Project cost estimate">
        <thead>
          <tr className="bg-[#d9d9d9]">
            <th className={ith}>SN</th>
            <th className={`${ith} text-left`}>DESCRIPTION</th>
            <th className={`${ith} text-right`}>AMOUNT (₵)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([desc, amount], i) => (
            <tr key={i} className="border-b border-[#ddd]">
              <td className={itd}>{i + 1}</td>
              <td className={`${itd} text-left`}>{desc}</td>
              <td className={`${itd} text-right`}>{num(amount)}</td>
            </tr>
          ))}
          <tr className="bg-[#d9d9d9] font-bold">
            <td className={itd}>7</td>
            <td className={`${itd} text-left`}>Grand total</td>
            <td className={`${itd} text-right`}>{num(subtotal)}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-3 text-[13px]">
        <div className="flex items-center justify-between">
          <span>Advance/paid</span><span>₵{num(advance)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between font-bold">
          <span>Balance B/Forward</span><span>₵{num(balance)}</span>
        </div>
      </div>
      <div className="mt-8 flex justify-between text-xs">
        <div className="text-center">
          <div className="mb-1 w-[150px] border-t border-black" />
          {j.client || "CLIENT"} (CUSTOMER)
        </div>
        <div className="text-center">
          <div className="mb-1 w-[150px] border-t border-black" />
          WIAFE AKENTEN STEPHEN (CEO)
        </div>
      </div>
      <div className="no-print mt-4 text-center">
        <button
          onClick={() => window.print()}
          className="rounded-md bg-ink px-6 py-2.5 text-canvas transition-[filter,transform] hover:brightness-125 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
        >
          Print / Save as PDF
        </button>
      </div>
    </div>
  );
}
