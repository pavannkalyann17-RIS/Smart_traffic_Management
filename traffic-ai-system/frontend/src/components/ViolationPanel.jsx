import { motion, AnimatePresence } from 'framer-motion'

const TYPE_CONFIG = {
  signalJump: {
    label : '🚨 Signal Jump',
    color : 'text-red-400',
    bg    : 'bg-red-500/10 border-red-500/40',
    badge : 'bg-red-500/20 text-red-300',
    glow  : 'shadow-[0_0_10px_rgba(239,68,68,0.2)]',
  },
  overspeed: {
    label : '⚡ Overspeed',
    color : 'text-orange-400',
    bg    : 'bg-orange-500/10 border-orange-500/40',
    badge : 'bg-orange-500/20 text-orange-300',
    glow  : 'shadow-[0_0_10px_rgba(251,146,60,0.2)]',
  },
}

const VTYPE_ICONS = { car:'🚗', bike:'🏍️', bus:'🚌', truck:'🚚', ambulance:'🚑' }

const ViolationPanel = ({ violations = [] }) => {
  const totalFines   = violations.reduce((s, v) => s + (v.fine || 0), 0)
  const signalJumps  = violations.filter(v => v.type === 'signalJump').length
  const overspeeds   = violations.filter(v => v.type === 'overspeed').length

  return (
    <div className="glass-panel p-5 rounded-xl border-[#2a2a3a] flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-bold text-indigo-600 uppercase tracking-[0.2em] flex items-center gap-2">
          <span>📷</span> AI Violation Detection
        </h2>
        {violations.length > 0 && (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="text-[9px] font-mono text-red-400 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded-full"
          >
            {violations.length} LOGGED
          </motion.div>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#0a0a0c] border border-[#1f1f2e] rounded-lg p-2.5 text-center">
          <div className="text-[8px] text-blue-600 uppercase tracking-widest mb-1 font-mono">Signal Jumps</div>
          <div className={`text-xl font-black font-mono ${signalJumps > 0 ? 'text-red-400' : 'text-indigo-900'}`}>
            {signalJumps}
          </div>
        </div>
        <div className="bg-[#0a0a0c] border border-[#1f1f2e] rounded-lg p-2.5 text-center">
          <div className="text-[8px] text-blue-600 uppercase tracking-widest mb-1 font-mono">Overspeed</div>
          <div className={`text-xl font-black font-mono ${overspeeds > 0 ? 'text-orange-400' : 'text-indigo-900'}`}>
            {overspeeds}
          </div>
        </div>
        <div className="bg-[#0a0a0c] border border-[#1f1f2e] rounded-lg p-2.5 text-center">
          <div className="text-[8px] text-blue-600 uppercase tracking-widest mb-1 font-mono">Total Fines</div>
          <div className={`text-sm font-black font-mono ${totalFines > 0 ? 'text-yellow-300' : 'text-indigo-900'}`}>
            ₹{totalFines > 999 ? (totalFines/1000).toFixed(1)+'k' : totalFines}
          </div>
        </div>
      </div>

      {/* Violation list */}
      <div className="flex-grow overflow-y-auto space-y-2 max-h-[260px] pr-1">
        <AnimatePresence>
          {violations.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-indigo-900 italic text-center py-6 text-[10px] border border-dashed border-slate-800 rounded-lg"
            >
              <div className="text-2xl mb-2">📷</div>
              No violations detected yet.
            </motion.div>
          )}

          {violations.map((v, idx) => {
            const cfg = TYPE_CONFIG[v.type] || TYPE_CONFIG.signalJump
            return (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className={`border rounded-lg p-2.5 ${cfg.bg} ${cfg.glow}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className={`text-[10px] font-black uppercase tracking-wider ${cfg.color}`}>
                    {cfg.label}
                  </div>
                  <div className="text-[8px] font-mono text-blue-600">{v.ts}</div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs">{VTYPE_ICONS[v.vehicleType] || '🚗'}</span>
                  <span className="text-[9px] font-mono text-blue-800 uppercase">{v.vehicleType}</span>
                  <span className="text-[9px] text-blue-600">•</span>
                  <span className="text-[9px] font-mono text-blue-800">{v.road} Road</span>
                  {v.speed && (
                    <>
                      <span className="text-[9px] text-blue-600">•</span>
                      <span className="text-[9px] font-mono text-orange-300">{v.speed}x limit</span>
                    </>
                  )}
                  <span className="ml-auto text-[9px] font-black font-mono text-yellow-300">
                    ₹{(v.fine || 0).toLocaleString()}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1">
                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold ${cfg.badge}`}>
                    {v.type === 'signalJump' ? 'RED LIGHT VIOLATION' : 'SPEED VIOLATION'}
                  </span>
                  <span className="text-[8px] text-indigo-900 font-mono ml-auto">#{v.id}</span>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Fine receipt style footer */}
      {violations.length > 0 && (
        <div className="border-t border-dashed border-[#2a2a3a] pt-3 flex justify-between items-center">
          <span className="text-[9px] text-blue-600 font-mono uppercase tracking-widest">
            AI Camera System • Auto-detected
          </span>
          <span className="text-[11px] font-black text-yellow-400 font-mono">
            TOTAL: ₹{totalFines.toLocaleString()}
          </span>
        </div>
      )}
    </div>
  )
}

export default ViolationPanel
