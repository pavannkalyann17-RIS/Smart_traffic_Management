import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const VIOLATION_TYPES = [
  { type: 'Red signal jumping', fine: 1000, severity: 'high' },
  { type: 'Over speeding', fine: 1500, severity: 'high' },
  { type: 'Lane violation', fine: 500, severity: 'medium' },
  { type: 'Wrong-side driving', fine: 2000, severity: 'critical' },
  { type: 'Zebra crossing violation', fine: 300, severity: 'low' },
  { type: 'Blocking the junction', fine: 800, severity: 'medium' },
  { type: 'Stop line crossing', fine: 200, severity: 'low' },
  { type: 'Emergency route obstruction', fine: 5000, severity: 'critical' },
]

const LOCATIONS = ['North Junction', 'South Control', 'East Avenue Bypass', 'West Boulevard']
const STATUSES = ['Unpaid', 'Paid', 'Unpaid', 'Unpaid'] // weight heavily towards unpaid

const generateMockData = (count = 15) => {
  return Array.from({ length: count }).map((_, i) => {
    const violationDef = VIOLATION_TYPES[Math.floor(Math.random() * VIOLATION_TYPES.length)]
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)]
    
    // Generate dates within last 24 hours
    const dateObj = new Date(Date.now() - Math.floor(Math.random() * 24 * 3600 * 1000))
    const date = dateObj.toLocaleDateString('en-IN')
    const time = dateObj.toLocaleTimeString('en-IN', { hour12: true, hour: '2-digit', minute: '2-digit' })
    
    // Generate vehicle number plate
    const states = ['TS', 'MH', 'KA', 'DL', 'TN']
    const state = states[Math.floor(Math.random() * states.length)]
    const code = String(Math.floor(Math.random() * 90 + 10))
    const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26))
    const num = String(Math.floor(Math.random() * 9000 + 1000))
    const plate = `${state}-${code}-${letters}-${num}`

    return {
      id: `V-${Math.floor(100000 + Math.random() * 900000)}`,
      plate,
      type: violationDef.type,
      fine: violationDef.fine,
      severity: violationDef.severity,
      date,
      time,
      location: LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)],
      status
    }
  }).sort((a, b) => new Date(`${b.date} ${b.time}`) - new Date(`${a.date} ${a.time}`))
}

const ViolationsPage = ({ onNavigate }) => {
  const [violations, setViolations] = useState([])

  useEffect(() => {
    // Generate mock initial data
    setViolations(generateMockData(20))

    // Simulate incoming new violations
    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        setViolations(prev => [generateMockData(1)[0], ...prev.slice(0, 49)]) // keep max 50
      }
    }, 8000)

    return () => clearInterval(interval)
  }, [])

  const getSeverityStyles = (severity) => {
    switch(severity) {
      case 'critical': return 'bg-rose-100 text-rose-800 border-rose-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-amber-100 text-amber-800 border-amber-200'
      case 'low': return 'bg-emerald-100 text-emerald-800 border-emerald-200'
      default: return 'bg-slate-100 text-slate-800 border-slate-200'
    }
  }

  return (
    <div className="min-h-screen pb-12 flex flex-col relative w-full selection:bg-brand-primary/20">
      {/* ── Navbar ── */}
      <nav className="glass-panel sticky top-4 mx-4 md:mx-6 z-50 px-6 py-4 border border-emerald-100/40 shadow-soft">
        <div className="max-w-[1500px] mx-auto flex flex-col lg:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-5">
            <div className="p-3 bg-rose-500/10 text-rose-600 rounded-2xl border border-rose-500/20 shadow-sm text-xl">
              📷
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-800 leading-none">
                Traffic<span className="text-rose-500">Enforcement</span>
              </h1>
              <p className="text-[10px] text-rose-800 font-bold mt-1.5 tracking-[0.1em] uppercase flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                Automated Violation Detection
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button 
              onClick={() => onNavigate('dashboard')} 
              className="text-[11px] uppercase tracking-widest font-black px-4 py-2 bg-indigo-100/60 text-indigo-900 rounded-xl border border-slate-200 hover:bg-emerald-200 transition-all active:scale-95"
            >
              ⬅ Back to Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="max-w-[1500px] w-full mx-auto p-4 sm:p-6 mt-2 flex flex-col gap-8 flex-grow">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="text-[10px] uppercase tracking-widest font-black text-slate-500">Total Violoations Today</div>
            <div className="text-3xl font-black text-slate-800">{violations.length * 3 + 142}</div>
          </div>
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="text-[10px] uppercase tracking-widest font-black text-slate-500">Top Violation</div>
            <div className="text-xl font-black text-orange-600 mt-1">Over speeding</div>
          </div>
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="text-[10px] uppercase tracking-widest font-black text-slate-500">Unpaid Fines</div>
            <div className="text-3xl font-black text-rose-600">
              ₹{(violations.filter(v => v.status === 'Unpaid').reduce((acc, v) => acc + v.fine, 0) * 12 + 45000).toLocaleString()}
            </div>
          </div>
          <div className="glass-panel p-5 flex flex-col gap-2">
            <div className="text-[10px] uppercase tracking-widest font-black text-slate-500">Detection Accuracy</div>
            <div className="text-3xl font-black text-emerald-600">99.4%</div>
          </div>
        </div>

        {/* Violations Table */}
        <div className="glass-panel overflow-hidden shadow-soft flex flex-col border border-slate-200/50">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
             <h2 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em] flex items-center gap-2">
               Live Detection Feed
             </h2>
             <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full border border-indigo-200">
               Auto-Refresh Active
             </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Record ID</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Number Plate</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Violation Type</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Location</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Date & Time</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Fine</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Status</th>
                </tr>
              </thead>
              <tbody>
                {violations.map((v, i) => (
                  <motion.tr 
                    key={v.id}
                    initial={(i === 0) ? { backgroundColor: '#fee2e2' } : false}
                    animate={{ backgroundColor: 'transparent' }}
                    transition={{ duration: 2 }}
                    className="hover:bg-emerald-50/30 transition-colors group"
                  >
                    <td className="px-6 py-4 border-b border-slate-50 text-[11px] font-bold text-slate-400">
                      {v.id}
                    </td>
                    <td className="px-6 py-4 border-b border-slate-50">
                      <div className="inline-flex items-center gap-2 bg-yellow-100/80 px-3 py-1.5 rounded border border-yellow-300 shadow-sm font-bold text-slate-800 tracking-wider">
                        {v.plate.split('-').map((p, idx) => (
                          <React.Fragment key={idx}>
                            <span>{p}</span>
                            {idx < 3 && <span className="w-1 h-1 bg-slate-400 rounded-full"></span>}
                          </React.Fragment>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 border-b border-slate-50">
                      <div className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-bold shadow-sm ${getSeverityStyles(v.severity)}`}>
                        {v.severity === 'critical' && <span className="mr-1">🚨</span>}
                        {v.type}
                      </div>
                    </td>
                    <td className="px-6 py-4 border-b border-slate-50 text-sm font-semibold text-slate-600">
                      📍 {v.location}
                    </td>
                    <td className="px-6 py-4 border-b border-slate-50 text-xs font-semibold text-slate-500">
                      <div>{v.date}</div>
                      <div className="text-slate-400 text-[10px]">{v.time}</div>
                    </td>
                    <td className="px-6 py-4 border-b border-slate-50">
                       <span className="font-black text-rose-600">₹{v.fine.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 border-b border-slate-50">
                      {v.status === 'Paid' ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Settled
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-rose-500">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Unpaid
                        </div>
                      )}
                    </td>
                  </motion.tr>
                ))}
                {violations.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500 font-bold">
                       No violations recorded on this shift.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  )
}

export default ViolationsPage
