import { motion } from 'framer-motion'
import MockVideoFeed from './MockVideoFeed'

const ROAD_NAMES = ['North', 'South', 'East', 'West']

const RoadPanel = ({ road, isActive, signalState, activeLanePhase, countdown, onEmergency, mode, customEmergencyId }) => {
  const isGreen  = isActive && signalState === 'Green'
  const isYellow = isActive && signalState === 'Yellow'

  const isIncomingActive = isGreen && activeLanePhase === 'incoming'
  const isOutgoingActive = isGreen && activeLanePhase === 'outgoing'

  const isEmergency = road.hasAmbulance || customEmergencyId === road.id

  const levelColors = {
    Low:    'text-blue-400 bg-blue-400/10 border-blue-400/30',
    Medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    High:   'text-red-400 bg-red-400/10 border-red-400/30',
  }

  return (
    <motion.div
      layout
      className={`glass-panel p-6 rounded-[2rem] relative transition-all duration-500 overflow-visible border-emerald-100/60 shadow-soft 
        ${isEmergency
          ? 'ring-4 ring-rose-500 shadow-xl shadow-rose-200 z-10 scale-[1.02] bg-rose-50/30'
          : isActive
            ? 'ring-2 ring-brand-primary shadow-xl shadow-brand-primary/10 z-0'
            : 'z-0'
        }`}
    >
      {isEmergency && (
        <div className="absolute -top-4 -right-4 bg-rose-600 border-[3px] border-emerald-100 text-white font-black text-[10px] px-4 py-2 rounded-2xl shadow-lg z-50 animate-pulse tracking-widest uppercase">
          🚨 Priority
        </div>
      )}

      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-3">
          <h2 className={`text-2xl font-black uppercase tracking-tight ${isActive ? 'text-brand-primary' : 'text-indigo-600'}`}>
            {road.id}
          </h2>
          <span className="px-2 py-0.5 bg-indigo-100/60 rounded text-[9px] text-blue-600 font-bold tracking-widest">CAM-0{ROAD_NAMES.indexOf(road.id) + 1}</span>
        </div>
        <span className={`px-3 py-1 rounded-xl text-[10px] font-black border uppercase tracking-wider shadow-sm ${levelColors[road.level]}`}>
          {road.level}
        </span>
      </div>

      <div className="flex gap-5">
        <div className={`relative w-full h-[220px] bg-slate-900 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${isEmergency ? 'border-rose-500' : 'border-slate-100 shadow-inner'}`}>
          <MockVideoFeed road={road} isIncomingActive={isIncomingActive} isOutgoingActive={isOutgoingActive} />
        </div>

        <div className="traffic-light-container p-4 rounded-2xl flex flex-col items-center justify-between min-w-[85px] max-h-[220px] shadow-lg">
          <div className="flex flex-col gap-4 w-full items-center">
            <div className={`light red ${(!isActive || signalState === 'Red') ? 'active' : ''}`} />
            <div className={`light yellow ${isYellow ? 'active' : ''}`} />
            <div className={`light green ${isGreen ? 'active' : ''}`} />
          </div>
          <div className="mb-2 text-center w-full">
            {isActive && countdown > 0 ? (
              <div className={`text-3xl font-black tabular-nums tracking-tighter ${isGreen ? 'text-emerald-400' : 'text-amber-400'}`}>
                {String(countdown).padStart(2, '0')}
              </div>
            ) : (
              <div className="text-3xl font-black text-slate-700/20">--</div>
            )}
          </div>
        </div>
      </div>

      {/* Direction Stats */}
      <div className="mt-6 bg-blue-50/60 border border-slate-100 rounded-2xl overflow-hidden flex divide-x divide-slate-100 shadow-inner">
        <div className={`flex-1 py-4 px-3 text-center transition-all duration-300 relative
          ${isIncomingActive ? 'bg-emerald-500/10' : 'hover:bg-indigo-100/60/50'}`}>
          <div className={`text-[10px] font-black uppercase tracking-[0.1em] mb-1 ${isIncomingActive ? 'text-emerald-600' : 'text-indigo-600'}`}>Incoming</div>
          <div className="text-3xl font-black text-slate-800 tabular-nums">{road.split?.coming?.total ?? 0}</div>
        </div>
        <div className={`flex-1 py-4 px-3 text-center transition-all duration-300 relative
          ${isOutgoingActive ? 'bg-emerald-500/10' : 'hover:bg-indigo-100/60/50'}`}>
          <div className={`text-[10px] font-black uppercase tracking-[0.1em] mb-1 ${isOutgoingActive ? 'text-emerald-600' : 'text-indigo-600'}`}>Outgoing</div>
          <div className="text-3xl font-black text-slate-800 tabular-nums">{road.split?.going?.total ?? 0}</div>
        </div>
      </div>

      {/* Score + Emergency Button */}
      <div className="mt-5 flex justify-between items-center text-sm bg-indigo-50/60 p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="px-4 py-2">
          <div className="text-indigo-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            Total Vehicles: <span className="text-slate-800 text-lg font-black">{road.total}</span>
          </div>
        </div>
        <button
          onClick={onEmergency}
          className="bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white active:scale-95 transition-all text-[10px] border border-rose-100 px-6 py-3 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest shadow-sm"
        >
          <span>🚨</span> EMERGENCY
        </button>
      </div>
    </motion.div>
  )
}

export default RoadPanel
