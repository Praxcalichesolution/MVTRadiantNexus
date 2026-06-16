import { ArrowRight, LockKeyhole, Sparkles } from 'lucide-react'

const TONE_STYLES = {
  nexus: {
    card: 'border-cyan-300/20 bg-cyan-300/[0.08]',
    badge: 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100',
    icon: 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100',
  },
  mvt: {
    card: 'border-teal-300/20 bg-teal-300/[0.08]',
    badge: 'border-teal-300/20 bg-teal-300/10 text-teal-100',
    icon: 'border-teal-300/20 bg-teal-300/10 text-teal-100',
  },
  trader: {
    card: 'border-amber-300/20 bg-amber-300/[0.08]',
    badge: 'border-amber-300/20 bg-amber-300/10 text-amber-100',
    icon: 'border-amber-300/20 bg-amber-300/10 text-amber-100',
  },
  credit: {
    card: 'border-violet-300/20 bg-violet-300/[0.08]',
    badge: 'border-violet-300/20 bg-violet-300/10 text-violet-100',
    icon: 'border-violet-300/20 bg-violet-300/10 text-violet-100',
  },
}

export default function ModuleCard({ module, onOpen }) {
  const styles = TONE_STYLES[module.key]

  return (
    <article className="group flex h-full flex-col rounded-[24px] border border-white/10 bg-white/[0.04] p-4 shadow-radiant backdrop-blur-2xl transition hover:-translate-y-1 hover:border-cyan-300/20 hover:bg-white/[0.065]">
      <div className="flex items-center justify-between gap-4">
        <div className={`rounded-[18px] border p-2.5 transition group-hover:scale-105 ${styles.icon}`}>
          <module.icon className="h-5 w-5" />
        </div>
        <div className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${styles.badge}`}>
          <Sparkles className="h-3 w-3" />
          AI-enabled
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400">
          {module.eyebrow}
        </p>
        <h3 className="mt-2 font-display text-xl text-slate-50">{module.name}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-300">{module.description}</p>
      </div>

      <div className={`mt-4 rounded-[20px] border p-3 ${styles.card}`}>
        <ul className="space-y-2 text-sm text-slate-200">
          {module.capabilities.slice(0, 2).map((capability) => (
            <li key={capability} className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 rounded-full bg-white/80" />
              <span>{capability}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {module.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/10 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-slate-300"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <button
          className={`inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition hover:-translate-y-0.5 ${
            module.canOpen
              ? 'border-white/12 bg-white/8 text-slate-50 hover:border-cyan-300/35 hover:bg-cyan-300/10 hover:text-cyan-100'
              : 'cursor-not-allowed border-white/10 bg-white/[0.03] text-slate-500'
          }`}
          onClick={module.canOpen ? () => onOpen(module.key) : undefined}
          disabled={!module.canOpen}
        >
          {module.canOpen ? (
            <>
              {module.cta}
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              <LockKeyhole className="h-4 w-4" />
              Provision Module
            </>
          )}
        </button>
      </div>
    </article>
  )
}
