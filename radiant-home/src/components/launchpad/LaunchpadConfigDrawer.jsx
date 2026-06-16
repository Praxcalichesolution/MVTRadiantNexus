import { Settings2, Star, X } from 'lucide-react'

export default function LaunchpadConfigDrawer({
  open,
  onClose,
  moduleConfig,
  updateModuleConfig,
}) {
  return (
    <div
      className={`fixed inset-0 z-50 transition ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <div
        className={`absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <aside
        className={`absolute right-0 top-0 h-full w-full max-w-2xl overflow-y-auto border-l border-white/10 bg-[#08111f]/95 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.45)] transition duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-100">
              <Settings2 className="h-3.5 w-3.5" />
              Module Launch Controls
            </div>
            <h2 className="mt-4 font-display text-3xl text-slate-50">
              Configure module access and URLs
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
              Keep Nexus internal, enable or disable downstream modules, and set the launch
              targets used by the demo cards on this page.
            </p>
          </div>

          <button
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-slate-300 transition hover:border-white/20 hover:text-white"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 space-y-4">
          {Object.entries(moduleConfig).map(([key, cfg]) => (
            <article
              key={key}
              className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl text-slate-50">{cfg.label}</h3>
                    {cfg.required && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-100">
                        <Star className="h-3 w-3" />
                        Required
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {cfg.internal
                      ? 'This module opens inside the current portal experience.'
                      : 'This module launches an external target for showcase or environment-specific access.'}
                  </p>
                </div>

                <label className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-cyan-400"
                    checked={cfg.enabled}
                    disabled={cfg.required}
                    onChange={(event) => updateModuleConfig(key, { enabled: event.target.checked })}
                  />
                  {cfg.enabled ? 'Enabled' : 'Disabled'}
                </label>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Launch URL
                </label>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 font-mono text-sm text-slate-200 outline-none transition focus:border-cyan-300/35"
                  value={cfg.url}
                  onChange={(event) => updateModuleConfig(key, { url: event.target.value })}
                  placeholder="http://localhost:5173"
                  disabled={cfg.internal}
                />
              </div>
            </article>
          ))}
        </div>
      </aside>
    </div>
  )
}
