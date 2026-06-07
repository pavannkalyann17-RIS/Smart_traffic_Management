import { motion, AnimatePresence } from 'framer-motion'

const LogPanel = ({ logs }) => {
  return (
    <div className="glass-panel p-4 rounded-xl border-slate-200 flex-grow flex flex-col max-h-[350px]">
      <h2 className="text-[11px] font-bold text-indigo-600 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
        <span>📡</span> Network Log
      </h2>
      <div className="flex-grow overflow-y-auto pr-2 space-y-2 font-mono text-[10px]">
        <AnimatePresence>
          {logs.map(log => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`p-2.5 rounded border flex flex-col gap-1.5 ${
                log.type === 'emergency' ? 'bg-red-500/10 border-red-300 text-black shadow-[0_0_10px_rgba(239,68,68,0.15)]' :
                log.type === 'ai'        ? 'bg-blue-500/10 border-blue-300 text-black' :
                log.type === 'warning'   ? 'bg-yellow-500/10 border-yellow-400 text-black' :
                log.type === 'system'    ? 'bg-green-500/10 border-green-300 text-black' :
                log.type === 'network'   ? 'bg-purple-500/10 border-purple-300 text-black' :
                log.type === 'predict'   ? 'bg-indigo-500/10 border-indigo-300 text-black' :
                                           'bg-indigo-100/60 border-slate-300 text-black'
              }`}
            >
              <span className="opacity-50 text-[8px] tracking-wider">{log.time}</span>
              <span className="leading-relaxed text-[11px]">{log.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {logs.length === 0 && (
          <div className="text-indigo-900 italic text-center mt-6 p-4 border border-slate-800 border-dashed rounded-lg">
            Simulation paused.
          </div>
        )}
      </div>
    </div>
  )
}

export default LogPanel
