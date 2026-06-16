export default function AICapabilityLayer({ capabilities }) {
  return (
    <section className="rounded-[34px] border border-white/10 bg-white/[0.045] p-6 shadow-radiant backdrop-blur-2xl md:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">
            AI Capability Layer
          </p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl text-slate-50 md:text-4xl">
            Every Radiant module is AI-native by design, not AI-added later.
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-7 text-slate-400">
          Shared context from Nexus means the same platform can automate workflows, surface
          predictive signals, and give teams natural-language access to operational truth.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {capabilities.map((capability) => (
          <article
            key={capability.title}
            className="rounded-[26px] border border-white/10 bg-slate-950/25 p-5 transition hover:-translate-y-1 hover:border-cyan-300/20"
          >
            <div className={`inline-flex rounded-2xl border p-3 ${capability.iconTone}`}>
              <capability.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl text-slate-50">{capability.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">{capability.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
