import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import RoadPanel from '../components/RoadPanel'
import MetricsPanel from '../components/MetricsPanel'
import NetworkMode from '../components/NetworkMode'
import LogPanel from '../components/LogPanel'
import SimpleJunction from '../components/SimpleJunction'
import * as api from '../services/api'

const VEHICLE_WEIGHTS = { bike: 1, car: 2, bus: 4, truck: 4 }
const ROAD_NAMES = ['North', 'South', 'East', 'West']
const TIMING = { Low: 20, Medium: 40, High: 60 }

// ── Dummy Initializers ────────────────────────────────────────────────
const generateFreshTraffic = (isPeakHour) => {
  const multiplier = isPeakHour ? 2.8 : 1
  return ROAD_NAMES.map(id => {
    const bikeC = Math.floor(Math.random() * 4 * multiplier)
    const bikeG = Math.floor(Math.random() * 4 * multiplier)
    const carC = Math.floor((Math.random() * 6 + 1) * multiplier)
    const carG = Math.floor((Math.random() * 6 + 1) * multiplier)
    const busC = Math.floor(Math.random() * 2 * multiplier)
    const busG = Math.floor(Math.random() * 2 * multiplier)
    const truckC = Math.floor(Math.random() * 2 * multiplier)
    const truckG = Math.floor(Math.random() * 2 * multiplier)
    const coming = bikeC + carC + busC + truckC
    const going = bikeG + carG + busG + truckG
    const total = coming + going
    const hasAmbulance = Math.random() < (isPeakHour ? 0.08 : 0.03)
    const score = Math.floor(
      (bikeC + bikeG) * VEHICLE_WEIGHTS.bike +
      (carC + carG) * VEHICLE_WEIGHTS.car +
      (busC + busG) * VEHICLE_WEIGHTS.bus +
      (truckC + truckG) * VEHICLE_WEIGHTS.truck
    )
    let level = 'Low'
    if (score >= (40 * (isPeakHour ? 1.5 : 1))) level = 'High'
    else if (score >= (20 * (isPeakHour ? 1.2 : 1))) level = 'Medium'
    return {
      id, split: {
        coming: { bike: bikeC, car: carC, bus: busC, truck: truckC, total: coming },
        going: { bike: bikeG, car: carG, bus: busG, truck: truckG, total: going },
      },
      total, score, level, hasAmbulance, penalty: 0,
    }
  })
}

const Dashboard = ({ onNavigate }) => {
  const [isSimulating, setIsSimulating] = useState(false)
  const [controlMode, setControlModeLocal] = useState('AI')
  const [peakHour, setPeakHourLocal] = useState(false)
  const [roads, setRoads] = useState(() => generateFreshTraffic(false))
  const [activeRoad, setActiveRoad] = useState(null)
  const [activeDestinations, setActiveDestinations] = useState([])
  const [signalState, setSignalState] = useState('Red')
  const [countdown, setCountdown] = useState(0)
  const [logs, setLogs] = useState([])
  const [emergency, setEmergency] = useState(null)
  const [vehiclesCleared, setVehiclesCleared] = useState(0)
  const [networkMode, setNetworkModeLocal] = useState(false)
  const [networkStatus, setNetworkStatus] = useState({})
  const [predictions, setPredictions] = useState([])
  const [currentTick, setCurrentTick] = useState(0)
  const [backendOnline, setBackendOnline] = useState(false)
  const [violations, setViolations] = useState([])

  const timerRef = useRef(null)
  const pollRef = useRef(null)
  const logIdRef = useRef(0)
  const menuRef = useRef(null)

  const addLog = useCallback((msg, type = 'info') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    logIdRef.current += 1
    setLogs(prev => [{ time, msg, type, id: logIdRef.current }, ...prev.slice(0, 49)])
  }, [])

  const handleViolation = useCallback((violation) => {
    setViolations(prev => [violation, ...prev.slice(0, 29)])
    const typeLabel = violation.type === 'signalJump' ? '🚨 SIGNAL VIOLATION' : '⚡ OVERSPEED'
    addLog(`${typeLabel}: ${(violation.vehicleType || '').toUpperCase()} on ${violation.road} Rd — Fine: ₹${(violation.fine || 0).toLocaleString()}`, 'emergency')
  }, [addLog])

  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false)

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (isMainMenuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMainMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [isMainMenuOpen])

  useEffect(() => {
    fetch('/api/get-traffic')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(() => { setBackendOnline(true); addLog('🔗 Backend API connected.', 'system') })
      .catch(() => { setBackendOnline(false); addLog('⚠️ Backend offline — running in local mode.', 'warning') })
  }, [])

  const syncConfig = useCallback(async (mode, peak, network) => {
    if (!backendOnline) return
    try { await api.configure({ control_mode: mode, peak_hour: peak, network_mode: network }) }
    catch { }
  }, [backendOnline])

  const setControlMode = (mode) => { setControlModeLocal(mode); syncConfig(mode, peakHour, networkMode) }
  const setPeakHour = (val) => {
    setPeakHourLocal(val); syncConfig(controlMode, val, networkMode)
    if (isSimulating) addLog(val ? '⚠️ PEAK HOUR ENABLED: Traffic volume scaling up.' : '📉 PEAK HOUR DISABLED: Standard operations resumed.', 'system')
  }
  const setNetworkMode = (val) => {
    setNetworkModeLocal(val); syncConfig(controlMode, peakHour, val)
    addLog(val ? '🌐 NETWORK MODE: City-wide coordination enabled.' : '🔲 NETWORK MODE: Reverted to single-intersection.', 'network')
  }

  useEffect(() => {
    if (!isSimulating || !backendOnline) return
    const poll = async () => {
      try {
        const [predData, netData] = await Promise.all([
          api.getPredictions(5),
          networkMode ? api.getNetworkStatus() : Promise.resolve(null),
        ])
        if (predData?.predictions) {
          setPredictions(predData.predictions); setCurrentTick(predData.current_tick)
          if (predData.predictions.length > 0 && predData.predictions[0].trend === 'rising')
            addLog(`🔮 AI FORECAST: Congestion trending upward — next ${predData.predictions.length} cycles.`, 'predict')
        }
        if (netData) setNetworkStatus(netData)
      } catch { }
    }
    poll()
    pollRef.current = setInterval(poll, 5000)
    return () => clearInterval(pollRef.current)
  }, [isSimulating, backendOnline, networkMode])

  useEffect(() => {
    if (!isSimulating) return
    timerRef.current = setInterval(() => {
      setCountdown(prev => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [isSimulating])

  useEffect(() => {
    if (!isSimulating) return
    if (countdown === 0) {
      if (signalState === 'Green' && activeRoad) {
        const clearance_rate = peakHour ? 25 : 15
        let newRoads = [...roads]
        let totalCleared = 0
        const deductVehicles = (splitSide, amount) => {
          let amt = amount
            ;['car', 'bike', 'bus', 'truck'].forEach(type => {
              const able = Math.min(splitSide[type], amt); splitSide[type] -= able; amt -= able
            })
          splitSide.total = splitSide.car + splitSide.bike + splitSide.bus + splitSide.truck
        }
        const srcIdx = newRoads.findIndex(r => r.id === activeRoad)
        if (srcIdx > -1) {
          const r = { ...newRoads[srcIdx], split: { ...newRoads[srcIdx].split, going: { ...newRoads[srcIdx].split.going } } }
          const startTotal = r.split.going.total
          deductVehicles(r.split.going, clearance_rate * Math.max(1, activeDestinations.length))
          totalCleared += (startTotal - r.split.going.total)
          r.total = r.split.coming.total + r.split.going.total; newRoads[srcIdx] = r
        }
        activeDestinations.forEach(destId => {
          const destIdx = newRoads.findIndex(r => r.id === destId)
          if (destIdx > -1) {
            const r = { ...newRoads[destIdx], split: { ...newRoads[destIdx].split, coming: { ...newRoads[destIdx].split.coming } } }
            const startTotal = r.split.coming.total
            deductVehicles(r.split.coming, clearance_rate)
            totalCleared += (startTotal - r.split.coming.total)
            r.total = r.split.coming.total + r.split.going.total; newRoads[destIdx] = r
          }
        })
        setRoads(newRoads); setVehiclesCleared(prev => prev + totalCleared)
        if (backendOnline) {
          api.simulateStep().then(data => {
            if (data?.network_status) setNetworkStatus(data.network_status); setCurrentTick(data?.tick || 0)
          }).catch(() => { })
        }
        setSignalState('Yellow'); setCountdown(3)
        addLog(`Transition: Concluding multi-lane flow from ${activeRoad}.`, 'warning')
      } else if (signalState === 'Yellow' || !activeRoad) {
        cycleToNextRoad()
      }
    }
  }, [countdown, isSimulating, signalState, activeRoad])

  const cycleToNextRoad = useCallback(() => {
    const freshTrafficData = generateFreshTraffic(peakHour)
    let currentRoads = roads.map(r => {
      const fresh = freshTrafficData.find(f => f.id === r.id)
      return { ...fresh, penalty: r.penalty || 0 }
    })
    let nextRoadObj
    if (emergency) {
      nextRoadObj = currentRoads.find(r => r.id === emergency.road)
      setEmergency(null)
      addLog(`🚨 MANUAL OVERRIDE: Granting absolute priority to ${nextRoadObj.id}. All other blocks halted.`, 'emergency')
    }
    if (!nextRoadObj) {
      const autoEmg = currentRoads.find(r => r.hasAmbulance)
      if (autoEmg) { nextRoadObj = autoEmg; addLog(`🚑 EMERGENCY DETECTED in network: Total junction lockdown for ${nextRoadObj.id} Route clearance!`, 'emergency') }
    }
    if (!nextRoadObj) {
      if (controlMode === 'Fixed') {
        const fixedOrder = ['North', 'East', 'South', 'West']
        const currIdx = fixedOrder.indexOf(activeRoad)
        const nextId = fixedOrder[(currIdx + 1) % 4] || 'North'
        nextRoadObj = currentRoads.find(r => r.id === nextId)
      } else {
        const sorted = [...currentRoads].sort((a, b) => (b.score + b.penalty) - (a.score + a.penalty))
        nextRoadObj = sorted[0]
        const naturalWinner = [...currentRoads].sort((a, b) => b.score - a.score)[0]
        if (naturalWinner.id !== nextRoadObj.id && nextRoadObj.penalty > 0)
          addLog(`🧠 MEMORY ROUTING: ${nextRoadObj.id} acquired control node to clear stagnant queue.`, 'ai')
        else
          addLog(`🧠 GRID ANALYSIS: ${nextRoadObj.id} chosen based strictly on local density (Score: ${nextRoadObj.score}).`, 'ai')
      }
    }
    currentRoads = currentRoads.map(r => {
      if (r.id === nextRoadObj.id) return { ...r, penalty: 0 }
      const bump = r.score >= 40 ? 8 : r.score >= 20 ? 4 : 2
      return { ...r, penalty: r.penalty + bump }
    })
    setRoads(currentRoads)
    const possibleRoutes = currentRoads.filter(r => r.id !== nextRoadObj.id)
    const combinedScore = possibleRoutes.reduce((sum, r) => sum + r.score, 0)
    const threshold3 = peakHour ? 150 : 90; const threshold2 = peakHour ? 80 : 45
    let numDests = 1
    if (combinedScore >= threshold3) numDests = 3
    else if (combinedScore >= threshold2) numDests = 2
    const chosenDests = possibleRoutes.sort((a, b) => b.score - a.score).slice(0, numDests).map(r => r.id)
    setActiveDestinations(chosenDests); setActiveRoad(nextRoadObj.id); setSignalState('Green')
    addLog(`🔀 DYNAMIC ROUTING: ${nextRoadObj.id} Outgoing mapped to [${chosenDests.join(', ')}] Incoming Based On Demand.`, 'ai')
    let assignTime = controlMode === 'Fixed' ? (peakHour ? 15 : 10) : (Math.floor(TIMING[nextRoadObj.level] / 2) || 12)
    if (nextRoadObj.hasAmbulance || emergency) assignTime = 20
    setCountdown(assignTime)
  }, [roads, controlMode, peakHour, activeRoad, emergency, addLog])

  const startSimulation = () => {
    setIsSimulating(true); addLog('🟢 Central Data Stream Connected. System Boot.', 'system')
    if (backendOnline) addLog('🔗 Backend API active — network & prediction data live.', 'system')
    if (!activeRoad) cycleToNextRoad()
  }
  const stopSimulation = () => { setIsSimulating(false); addLog('🔴 Simulation System Disconnected.', 'system') }

  const triggerEmergency = useCallback(async (roadId) => {
    if (activeRoad === roadId && signalState === 'Green') {
      setCountdown(prev => prev + 15); addLog(`Manual Extension: +15s explicitly granted to ${roadId}.`, 'ai')
    } else {
      setEmergency({ road: roadId })
      if (signalState === 'Green') { setSignalState('Yellow'); setCountdown(3); addLog('🚨 PRIORITY BREACH: Force-stopping active node for emergency!', 'emergency') }
    }
    if (backendOnline) { try { await api.triggerEmergency('A', roadId[0]) } catch { } }
  }, [activeRoad, signalState, addLog, backendOnline])

  const handleReset = async () => {
    setRoads(generateFreshTraffic(false))
    setActiveRoad(null); setActiveDestinations([]); setSignalState('Red'); setCountdown(0)
    setLogs([]); setEmergency(null); setVehiclesCleared(0); setIsSimulating(false)
    setPredictions([]); setNetworkStatus({}); setCurrentTick(0); setViolations([])
    if (backendOnline) { try { await api.resetSimulation() } catch { } }
    addLog('🔄 System reset complete.', 'system')
  }

  return (
    <div className="min-h-screen pb-12 flex flex-col relative w-full selection:bg-brand-primary/20">
      <nav className="glass-panel sticky top-4 mx-4 md:mx-6 z-50 px-6 py-4 border border-emerald-100/40 shadow-soft">
        <div className="max-w-[1500px] mx-auto flex flex-col lg:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-5 relative" ref={menuRef}>
            <button 
              onClick={() => setIsMainMenuOpen(!isMainMenuOpen)}
              className="p-3 bg-brand-primary/10 hover:bg-brand-primary/20 rounded-2xl border border-brand-primary/20 shadow-sm text-xl cursor-pointer transition-all active:scale-95"
              title="System Menu"
            >
              🚦
            </button>
            <AnimatePresence>
              {isMainMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-16 left-0 w-56 text-left bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-2xl border border-emerald-100 dark:border-slate-700 overflow-hidden flex flex-col z-[100] p-2"
                >
                  <div className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-700 mb-2">
                    System Menu
                  </div>
                  
                  <button 
                    onClick={() => { onNavigate('analytics'); setIsMainMenuOpen(false) }} 
                    className="flex items-center w-full gap-3 px-3 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors text-left"
                  >
                    📈 View Analytics
                  </button>

                  <button 
                    onClick={() => { onNavigate('violations'); setIsMainMenuOpen(false) }} 
                    className="flex items-center w-full gap-3 px-3 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors text-left"
                  >
                    🚨 Violations & Fines
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-800 leading-none">
                Traffic<span className="text-brand-primary">AI</span> <span className="text-brand-secondary">System</span>
              </h1>
              <p className="text-[10px] text-blue-800 font-bold mt-1.5 tracking-[0.1em] uppercase flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse"></span>
                Intelligent Urban Flow Management
                {backendOnline && <span className="text-emerald-600 ml-1 font-black">● API ACTIVE</span>}
                {violations.length > 0 && <span className="text-rose-500 ml-1 font-black">● {violations.length} ALERTS</span>}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 ml-auto">
            <div className="flex gap-2">
              <button 
                onClick={handleReset} 
                className="text-[11px] uppercase tracking-widest font-black px-4 py-2 bg-indigo-100/60 text-indigo-900 rounded-xl border border-slate-200 hover:bg-emerald-200 transition-all active:scale-95"
              >
                🔄 Reset
              </button>

              {isSimulating ? (
                <button 
                  onClick={stopSimulation} 
                  className="bg-rose-500 text-white px-6 py-2 rounded-xl hover:bg-rose-600 active:scale-95 transition-all text-[11px] font-black tracking-widest uppercase shadow-lg shadow-rose-200"
                >
                  Stop System
                </button>
              ) : (
                <button 
                  onClick={startSimulation} 
                  className="bg-emerald-500 text-white px-6 py-2 rounded-xl hover:bg-emerald-600 active:scale-95 transition-all text-[11px] font-black tracking-widest uppercase shadow-lg shadow-emerald-200"
                >
                  Launch Live
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>


      <main className="max-w-[1500px] w-full mx-auto p-4 sm:p-6 mt-2 flex flex-col gap-8 flex-grow">

        {/* ── TASK 1: TOP SECTION (Dashboard Layout) ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: 4 Road Panels (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-black text-indigo-800 uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="text-xl">📡</span> Live Control Terminals
              </h2>
              <div className="flex-1 h-px bg-emerald-200" />
            </div>
            {/* 2x2 Grid for North/South top, East/West bottom */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {roads.map(road => {
                const isSource = activeRoad === road.id
                const isDest = activeDestinations.includes(road.id)
                const isMoving = isSource || isDest
                const currentSignal = isMoving ? signalState : 'Red'
                let phase = null
                if (isSource) phase = 'outgoing'
                if (isDest) phase = 'incoming'
                return (
                  <RoadPanel key={road.id} road={road} isActive={isMoving} signalState={currentSignal}
                    activeLanePhase={phase} countdown={isMoving ? countdown : 0}
                    onEmergency={() => triggerEmergency(road.id)} mode={controlMode} customEmergencyId={emergency?.road} />
                )
              })}
            </div>
          </div>

          {/* Right: Live Metrics Feed (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-black text-indigo-800 uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="text-xl">📊</span> Performance Intelligence
              </h2>
              <div className="flex-1 h-px bg-emerald-200" />
            </div>

            {/* ── NEW VISUAL JUNCTION ── */}
            <div className="glass-panel p-6 shadow-soft">
              <h3 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-4">Traffic Hub Visualizer</h3>
              <SimpleJunction activeRoad={activeRoad} activeDestinations={activeDestinations} signalState={signalState} />
            </div>

            <MetricsPanel roads={roads} controlMode={controlMode} peakHour={peakHour} vehiclesCleared={vehiclesCleared} />
            <LogPanel logs={logs} />
          </div>
        </section>
      </main>
    </div>
  )
}

export default Dashboard
