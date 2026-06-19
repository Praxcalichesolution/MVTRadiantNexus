export default function LaunchpadFooter() {
  return (
    <footer className="rounded-[30px] border border-white/10 bg-white/[0.04] p-6 shadow-radiant backdrop-blur-2xl md:p-8">
      <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr] xl:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-slate-400">
            Platform Summary
          </p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl text-slate-50">
            One platform for ingestion, segment P&amp;L, trading, credit, and risk.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
            Radiant helps energy enterprises stop stitching together separate tools for data,
            operations, and decision support. Nexus supplies the governed foundation; the
            downstream modules turn that foundation into speed, clarity, and action.
          </p>
        </div>

        <div className="grid gap-3">
          {[
            'Radiant Nexus centralizes ingestion, governance, and AI context.',
            'Radiant Segment P&L adds margin visibility with segment-level reconciliation and attribution.',
            'Radiant Trader, Credit, and Risk extend that same context to front-office and control teams.',
          ].map((line) => (
            <div
              key={line}
              className="rounded-2xl border border-white/8 bg-slate-950/25 px-4 py-3 text-sm leading-6 text-slate-300"
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
