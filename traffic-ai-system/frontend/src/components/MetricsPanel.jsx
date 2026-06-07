import { motion } from 'framer-motion'

const MetricsPanel = ({ roads, controlMode, peakHour, vehiclesCleared }) => {
  const totalVehiclesActive = roads.reduce((sum, r) => sum + (r.total || 0), 0)
  const aiImprovement = controlMode === 'AI' ? (peakHour ? 56.4 : 38.2) : 0
  const avgWaitTime   = controlMode === 'AI' ? (peakHour ? 42 : 24) : (peakHour ? 85 : 55)

  return (
    <div className="glass-panel p-6 rounded-[2rem] border-emerald-100/60 shadow-soft flex flex-col gap-4">
      <h2 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] flex items-center gap-2">
        <span className="text-base">📈</span> Network Intelligence
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50/60 p-4 rounded-2xl border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="text-[9px] text-blue-600 mb-1 font-black uppercase tracking-widest">Avg Wait Time</div>
          <div className="text-3xl font-black text-slate-800 flex items-baseline gap-1">
            {avgWaitTime}<span className="text-xs text-indigo-600 font-bold uppercase">sec</span>
          </div>
        </div>
        <div className="bg-blue-50/60 p-4 rounded-2xl border border-slate-100 group hover:shadow-md transition-all">
          <div className="text-[9px] text-blue-600 mb-1 font-black uppercase tracking-widest">Efficiency Boost</div>
          <div className={`text-3xl font-black ${controlMode === 'AI' ? 'text-brand-primary' : 'text-blue-800'}`}>
            +{aiImprovement.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-brand-primary/5 p-4 rounded-2xl border border-brand-primary/10 group hover:bg-brand-primary/10 transition-all">
          <div className="text-[9px] text-brand-primary/60 mb-1 font-black uppercase tracking-widest">Active Units</div>
          <div className="text-2xl font-black text-slate-800">{totalVehiclesActive}</div>
        </div>
        <div className="bg-brand-secondary/5 p-4 rounded-2xl border border-brand-secondary/10 group hover:bg-brand-secondary/10 transition-all">
          <div className="text-[9px] text-brand-secondary/70 mb-1 font-black uppercase tracking-widest">Units Cleared</div>
          <div className="text-2xl font-black text-slate-800">{vehiclesCleared}</div>
        </div>
      </div>
    </div>
  )
}

export default MetricsPanel
