import { ArrowRight, ChartNetwork, Settings2, Sparkles } from 'lucide-react'
import calicheLogo from '../../assets/caliche-logo.png'

const HERO_STATS = [
  { label: 'Sources', value: '12+', detail: 'Docs, feeds, ERP, ETRM' },
  { label: 'Core', value: 'Nexus', detail: 'Unified AI data layer' },
  { label: 'Launches', value: '4', detail: 'Segment P&L, Trader, Credit, Risk' },
]

export default function LaunchpadHero({ onOpenNexus, onExploreArchitecture, onConfigure }) {
  return (
    <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.045] p-5 shadow-radiant backdrop-blur-2xl md:p-6">
      <div className="absolute inset-0 bg-radiant-shell opacity-90" />
      <div className="absolute -left-12 top-6 h-36 w-36 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative flex flex-col gap-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-[20px] border border-white/10 bg-white/90 p-2 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
              <img
                src={calicheLogo}
                alt="Caliche Solutions"
                className="h-16 w-16 rounded-[14px] object-contain"
              />
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-cyan-200">
                <Sparkles className="h-3 w-3" />
                Caliche Solutions
              </div>

              <div>
                <h1 className="font-display text-4xl font-semibold tracking-[-0.05em] text-slate-50 md:text-5xl">
                  Radiant
                </h1>
                <p className="mt-1 text-sm uppercase tracking-[0.24em] text-cyan-100/90 md:text-base">
                  AI-first Energy launch pad
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-400 to-teal-300 px-4 text-sm font-semibold text-slate-950 shadow-[0_16px_38px_rgba(45,212,191,0.28)] transition hover:-translate-y-0.5 hover:brightness-105"
              onClick={onOpenNexus}
            >
              Open Nexus
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-4 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-cyan-300/10 hover:text-cyan-100"
              onClick={onExploreArchitecture}
            >
              <ChartNetwork className="h-4 w-4" />
              Architecture
            </button>
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-4 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-violet-300/35 hover:bg-violet-300/10 hover:text-violet-100"
              onClick={onConfigure}
            >
              <Settings2 className="h-4 w-4" />
              Configure
            </button>
          </div>
        </div>

        <div className="max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
          Nexus ingests fragmented energy data, normalizes it, and launches AI-ready workflows
          for segment P&amp;L, trading, credit, and risk teams.
        </div>
      </div>

      <div className="relative mt-5 grid gap-3 md:grid-cols-3">
        {HERO_STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-[20px] border border-white/10 bg-slate-950/35 px-4 py-3 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-cyan-300/25 hover:bg-white/[0.08]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400">
              {stat.label}
            </p>
            <div className="mt-2 flex items-end justify-between gap-4">
              <span className="font-display text-2xl text-slate-50">{stat.value}</span>
              <span className="max-w-[14rem] text-right text-[11px] leading-5 text-slate-400">
                {stat.detail}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
