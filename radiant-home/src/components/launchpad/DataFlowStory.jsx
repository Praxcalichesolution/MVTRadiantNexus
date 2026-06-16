import { ArrowRight, Bot, DatabaseZap, Orbit, Sparkles, Zap } from 'lucide-react'

export default function DataFlowStory({ sources, stages, downstreamModules }) {
  return (
    <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.04] p-5 shadow-radiant backdrop-blur-2xl md:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_34%),linear-gradient(180deg,rgba(13,20,37,0.96),rgba(9,14,28,0.98))]" />
      <div className="absolute left-1/2 top-[44%] hidden h-px w-[24%] -translate-x-[118%] bg-gradient-to-r from-transparent via-cyan-300/70 to-cyan-300/10 xl:block" />
      <div className="absolute left-1/2 top-[44%] hidden h-px w-[24%] translate-x-[18%] bg-gradient-to-r from-cyan-300/10 via-violet-300/70 to-transparent xl:block" />

      <div className="relative mb-5 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">
            Launch Matrix
          </p>
          <h2 className="mt-2 max-w-3xl font-display text-2xl text-slate-50 md:text-3xl">
            Short path in. Fast path out.
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-6 text-slate-400">
          Source systems in, Nexus at center, business modules out.
        </p>
      </div>

      <div className="relative grid gap-5 xl:grid-cols-[0.85fr,1.2fr,0.95fr] xl:items-center">
        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {sources.map((group) => (
            <article
              key={group.title}
              className="group rounded-[22px] border border-white/10 bg-slate-950/30 p-4 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-cyan-300/25 hover:bg-cyan-300/[0.08]"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-white/12 bg-white/6 p-2.5 text-cyan-200 transition group-hover:bg-cyan-300/15">
                  <group.icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-base text-slate-50">{group.title}</h3>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">
                    {group.items.slice(0, 3).join(' • ')}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-cyan-300/20 bg-[linear-gradient(160deg,rgba(14,28,49,0.98),rgba(17,27,56,0.88),rgba(8,13,28,0.98))] p-5 shadow-[0_32px_90px_rgba(14,165,233,0.16)]">
          <div className="absolute -right-10 top-0 h-40 w-40 rounded-full bg-cyan-300/15 blur-3xl" />
          <div className="absolute -left-8 bottom-0 h-36 w-36 rounded-full bg-teal-300/10 blur-3xl" />

          <div className="relative grid gap-4 lg:grid-cols-[0.95fr,1.05fr] lg:items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-cyan-100">
                <Orbit className="h-3 w-3" />
                Core platform
              </div>

              <div className="relative mx-auto flex h-52 w-52 items-center justify-center rounded-full border border-cyan-300/18 bg-[radial-gradient(circle,rgba(56,189,248,0.13),rgba(6,12,26,0.18)_55%,transparent_70%)]">
                <div className="absolute inset-4 rounded-full border border-dashed border-cyan-300/20" />
                <div className="absolute inset-9 rounded-full border border-cyan-300/10" />
                <div className="absolute left-6 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(56,189,248,0.8)] animate-orbit" />
                <div className="absolute right-7 top-9 h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_16px_rgba(167,139,250,0.8)] animate-orbit" />
                <div className="absolute bottom-8 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.8)] animate-orbit" />

                <div className="relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-[32px] border border-cyan-300/25 bg-slate-950/65 text-center shadow-glow backdrop-blur-xl">
                  <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-cyan-100">
                    <DatabaseZap className="h-7 w-7" />
                  </div>
                  <h3 className="mt-3 font-display text-xl text-slate-50">Nexus</h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-cyan-100/80">
                    Ingest • Normalize • Launch
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-[22px] border border-white/10 bg-slate-950/28 p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  <Bot className="h-3.5 w-3.5 text-cyan-200" />
                  AI chain
                </div>
                <div className="grid gap-2">
                  {stages.map((stage) => (
                    <div
                      key={stage.title}
                      className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.045] px-3 py-2 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.08]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-100">
                          <stage.icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-sm text-slate-200">{stage.title}</span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-600" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
                {[
                  ['AI agents', Sparkles],
                  ['Live alerts', Zap],
                  ['Search ready', Bot],
                ].map(([label, Icon]) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-[18px] border border-white/10 bg-white/[0.045] px-3 py-2 text-sm text-slate-200 transition hover:border-violet-300/20 hover:bg-violet-300/[0.08]"
                  >
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-violet-100">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3">
          {downstreamModules.map((module) => (
            <article
              key={module.name}
              className={`group rounded-[22px] border p-4 backdrop-blur-xl transition hover:-translate-y-0.5 hover:brightness-110 ${module.tone}`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className={`rounded-2xl border p-2.5 transition group-hover:scale-105 ${module.iconTone}`}>
                  <module.icon className="h-4 w-4" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                  {module.label}
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg text-slate-50">{module.name}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {module.outcomes.map((outcome) => (
                  <span
                    key={outcome}
                    className="rounded-full border border-white/10 bg-white/8 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                  >
                    {outcome}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
