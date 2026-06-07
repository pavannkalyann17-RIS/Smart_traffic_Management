import { motion, AnimatePresence } from 'framer-motion'

const TREND_CONFIG = {
  rising:  { color: '#ef4444', icon: '📈', label: 'Rising',  bg: 'bg-rose-50', text: 'text-rose-600' },
  falling: { color: '#10b981', icon: '📉', label: 'Falling', bg: 'bg-emerald-50', text: 'text-emerald-600' },
  stable:  { color: '#3b82f6', icon: '📊', label: 'Stable',  bg: 'bg-blue-50', text: 'text-blue-600' },
}

const PredictionBar = ({ pred, maxQ, index }) => {
  const fillPct   = Math.min(100, maxQ > 0 ? (pred.predicted_avg_queue / maxQ) * 100 : 0)
  const trend     = TREND_CONFIG[pred.trend] || TREND_CONFIG.stable
  const confColor = pred.confidence >= 80 ? 'text-emerald-600' : pred.confidence >= 60 ? 'text-amber-600' : 'text-rose-600'

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="flex items-center gap-4 bg-indigo-50/60 border border-slate-100 rounded-2xl px-4 py-3 group hover:shadow-md transition-all"
    >
      <div className="flex flex-col items-center min-w-[40px]">
        <div className="text-[9px] text-indigo-600 font-black uppercase tracking-widest">T+{index + 1}</div>
        <div className="text-xs font-black text-slate-800">C{pred.cycle}</div>
      </div>

      <div className="flex-1 h-2.5 bg-indigo-100/60 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${fillPct}%` }}
          transition={{ type: 'spring', stiffness: 80, delay: index * 0.07 }}
          className="h-full rounded-full"
          style={{ backgroundColor: trend.color }}
        />
      </div>

      <div className="min-w-[50px] text-right">
        <span className={`text-[13px] font-black ${trend.text}`}>
          {pred.predicted_avg_queue.toFixed(1)}
        </span>
      </div>

      <span className="text-base">{trend.icon}</span>

      <div className="flex flex-col items-end min-w-[40px]">
        <div className="text-[9px] text-indigo-600 font-black uppercase">Conf.</div>
        <div className={`text-[11px] font-black ${confColor}`}>
          {pred.confidence}%
        </div>
      </div>
    </motion.div>
  )
}

const PredictionPanel = ({ predictions, currentTick, isSimulating }) => {
  if (!isSimulating || predictions.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-[2rem] border-emerald-100/60 shadow-soft h-full flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-blue-50/60 rounded-3xl flex items-center justify-center text-3xl mb-4 border border-slate-100">
          🔮
        </div>
        <h2 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-2">AI Prediction Engine</h2>
        <p className="text-xs text-blue-600 font-bold max-w-[200px]">
          {isSimulating
            ? 'Analyzing traffic patterns to generate next-cycle forecasts...'
            : 'Start simulation to activate predictive AI forecasting.'}
        </p>
      </div>
    )
  }

  const trend    = predictions[0]?.trend || 'stable'
  const trendCfg = TREND_CONFIG[trend] || TREND_CONFIG.stable
  const maxQ     = Math.max(1, ...predictions.map(p => p.predicted_avg_queue))
  const avgConf  = Math.round(predictions.reduce((s, p) => s + p.confidence, 0) / predictions.length)

  return (
    <div className="glass-panel p-6 rounded-[2rem] border-emerald-100/60 shadow-soft h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-brand-primary/20">
            🔮
          </div>
          <div>
            <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em]">AI Forecast</h2>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest">Active Processing</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6 bg-blue-50/60/50 border border-slate-100 rounded-2xl px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{trendCfg.icon}</span>
          <div>
            <div className="text-[9px] text-indigo-600 font-black uppercase tracking-wider">Projected</div>
            <div className={`text-sm font-black uppercase tracking-widest ${trendCfg.text}`}>
              {trendCfg.label}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] text-indigo-600 font-black uppercase tracking-wider">Avg Conf.</div>
          <div className={`text-sm font-black ${avgConf >= 75 ? 'text-emerald-600' : avgConf >= 55 ? 'text-amber-600' : 'text-rose-600'}`}>
            {avgConf}%
          </div>
        </div>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto pr-1 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {predictions.map((pred, i) => (
            <PredictionBar key={pred.cycle} pred={pred} maxQ={maxQ} index={i} />
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
        <div className="flex gap-4">
          {Object.values(TREND_CONFIG).map(cfg => (
            <div key={cfg.label} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
              <span className="text-[9px] text-indigo-600 font-black uppercase tracking-widest">{cfg.label}</span>
            </div>
          ))}
        </div>
        <div className="text-[9px] text-blue-800 font-bold uppercase tracking-tighter">Cycle T+{currentTick}</div>
      </div>
    </div>
  )
}

export default PredictionPanel
