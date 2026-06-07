import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Geometry ────────────────────────────────────────────────────────────────
const SIZE = 520
const RW   = 100
const CX   = SIZE / 2
const CY   = SIZE / 2
const JX1  = CX - RW / 2   // 210
const JY1  = CY - RW / 2   // 210
const JX2  = CX + RW / 2   // 310
const JY2  = CY + RW / 2   // 310
const STOP_OFFSET = 22

// ── Lane definitions (right-hand traffic, top-down view) ────────────────────
// ── Shape definitions (right-hand traffic, top-down view) ────────────────────
const LANES = {
  'North-in':  { axis:'y', fixed: 283, dir: 1,  start:-70,      stopAt: JY1-STOP_OFFSET, end: JY2+50  },
  'North-out': { axis:'y', fixed: 237, dir:-1,  start: JY2+20,  stopAt: null,            end:-70      },
  'South-in':  { axis:'y', fixed: 237, dir:-1,  start: SIZE+70, stopAt: JY2+STOP_OFFSET, end: JY1-50  },
  'South-out': { axis:'y', fixed: 283, dir: 1,  start: JY1-20,  stopAt: null,            end: SIZE+70 },
  'East-in':   { axis:'x', fixed: 237, dir:-1,  start: SIZE+70, stopAt: JX2+STOP_OFFSET, end: JX1-50  },
  'East-out':  { axis:'x', fixed: 283, dir: 1,  start: JX1-20,  stopAt: null,            end: SIZE+70 },
  'West-in':   { axis:'x', fixed: 283, dir: 1,  start:-70,      stopAt: JX1-STOP_OFFSET, end: JX2+50  },
  'West-out':  { axis:'x', fixed: 237, dir:-1,  start: JX2+20,  stopAt: null,            end:-70      },
}

// ── Vehicle visual config ───────────────────────────────────────────────────
const VEH = {
  car:      { wide: 16, long: 26, color:'#3b82f6', border:'#2563eb', label:'CAR' }, // Blue
  bike:     { wide: 10, long: 18, color:'#10b981', border:'#059669', label:'BIKE'}, // Emerald
  bus:      { wide: 22, long: 40, color:'#8b5cf6', border:'#7c3aed', label:'BUS' }, // Violet
  truck:    { wide: 20, long: 36, color:'#6366f1', border:'#4f46e5', label:'TRK' }, // Indigo
  ambulance:{ wide: 20, long: 34, color:'#ef4444', border:'#dc2626', label:'AMB' }, // Red
}

const BASE_SPEEDS = { car:1.8, bike:2.4, bus:1.1, truck:1.2, ambulance:2.8 }
const SPEED_LIMIT = 2.6

let _vioId = 0

// ── Helpers ─────────────────────────────────────────────────────────────────
const getVis = (type, axis) => {
  const v = VEH[type]
  if (!v) return VEH.car
  return axis === 'x'
    ? { w: v.long, h: v.wide, color: v.color, border: v.border, label: v.label }
    : { w: v.wide, h: v.long, color: v.color, border: v.border, label: v.label }
}

const buildVehicles = (roadsData = [], simulationMode = 'both') => {
  const pool = []
  Object.entries(LANES).forEach(([laneKey, lane]) => {
    const [roadId, side] = laneKey.split('-')
    const rd = roadsData.find(r => r.id === roadId) || { total: 4, hasAmbulance: false }
    const count = Math.min(4, Math.max(2, Math.ceil(rd.total / 5)))
    const spacing = 72

    for (let i = 0; i < count; i++) {
      const isAmb = i === 0 && rd.hasAmbulance && side === 'in' && simulationMode !== 'violation'
      const types  = ['car','car','bike','bus','truck']
      const type   = isAmb ? 'ambulance' : types[i % types.length]
      const isFast = !isAmb && Math.random() < 0.09 && simulationMode !== 'emergency'
      const bs     = BASE_SPEEDS[type] * (isFast ? 1.85 : 1) * (0.85 + Math.random()*0.3)

      // Spread vehicles so road looks populated at start
      const basePos = lane.stopAt !== null ? lane.stopAt : (lane.dir===1 ? lane.start : lane.start)
      const pos     = lane.dir === 1
        ? basePos - i * spacing
        : basePos + i * spacing

      const vis = getVis(type, lane.axis)
      pool.push({
        id: `v-${laneKey}-${i}-${Date.now()}-${Math.random().toFixed(4)}`,
        laneKey, roadId, side, type,
        pos, speed: bs * 0.5, baseSpeed: bs,
        isEmergency: isAmb, isOverspeed: isFast,
        violationLogged: false, speedViolationLogged: false,
        flashPhase: Math.random() * Math.PI * 2,
        ...vis,
      })
    }
  })
  return pool
}

// ── Component ───────────────────────────────────────────────────────────────
const JunctionView = ({ roads, activeRoad, activeDestinations, signalState, isSimulating, onViolation, simulationMode = 'both' }) => {
  const canvasRef   = useRef(null)
  const frameRef    = useRef(null)
  const vehiclesRef = useRef([])
  const activeRoadRef  = useRef(activeRoad)
  const activeDestsRef = useRef(activeDestinations)
  const signalRef      = useRef(signalState)
  const simRef         = useRef(isSimulating)
  const tickRef        = useRef(0)
  const modeRef        = useRef(simulationMode)

  const [violationFlash, setViolationFlash] = useState(null)
  const [cameraActive,   setCameraActive]   = useState(false)

  // Sync refs
  useEffect(() => { activeRoadRef.current  = activeRoad       }, [activeRoad])
  useEffect(() => { activeDestsRef.current = activeDestinations}, [activeDestinations])
  useEffect(() => { signalRef.current      = signalState       }, [signalState])
  useEffect(() => { simRef.current         = isSimulating      }, [isSimulating])
  useEffect(() => { modeRef.current        = simulationMode    }, [simulationMode])

  // Init / re-init vehicles when roads data changes
  useEffect(() => {
    vehiclesRef.current = buildVehicles(roads, simulationMode)
  }, [JSON.stringify(roads?.map(r => `${r.id}:${r.total}:${r.hasAmbulance}`)), simulationMode])

  // Dispatch violation (debounced by ID)
  const dispatchViolation = useCallback((v) => {
    if (!simRef.current) return
    _vioId++
    const id = _vioId
    const ts = new Date().toLocaleTimeString('en-US', { hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit' })
    const fine = v.type === 'signalJump' ? Math.floor(Math.random()*2000+1000) : Math.floor(Math.random()*500+300)
    const violation = {
      id, ts,
      type: v.type,
      road: v.roadId,
      vehicleType: v.vType,
      vehicleId: v.vehicleId,
      fine,
      speed: v.speed,
      label: v.type === 'signalJump' ? 'SIGNAL VIOLATION' : 'OVERSPEED DETECTED',
    }
    setViolationFlash(violation)
    setCameraActive(true)
    setTimeout(() => setCameraActive(false), 2000)
    setTimeout(() => setViolationFlash(null),  3500)
    onViolation?.(violation)
  }, [onViolation])

  // ── Draw loop ─────────────────────────────────────────────────────────────
  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, SIZE, SIZE)

    tickRef.current += 1
    const tick = tickRef.current

    vehiclesRef.current.forEach(v => {
      const lane = LANES[v.laneKey]
      if (!lane) return

      const roadActive = activeRoadRef.current === v.roadId || activeDestsRef.current.includes(v.roadId)
      const green      = signalRef.current === 'Green'
      const isIn       = v.side === 'in'

      // Motion logic
      let canMove
      if (v.isEmergency) {
        canMove = true
      } else if (isIn) {
        canMove = roadActive && green
      } else {
        canMove = true
      }

      if (canMove) {
        v.speed = Math.min(v.baseSpeed, v.speed + 0.04)
        v.pos  += lane.dir * v.speed
      } else if (isIn && lane.stopAt !== null) {
        const dist = lane.dir === 1 ? lane.stopAt - v.pos : v.pos - lane.stopAt
        if (dist > 3) {
          const decel = Math.min(1, dist / 45)
          v.speed = v.baseSpeed * decel
          v.pos  += lane.dir * Math.max(0.15, v.speed)
        } else {
          v.speed = 0
          v.pos   = lane.stopAt
        }
      }

      // Signal Jump Detection
      if (modeRef.current !== 'emergency' && isIn && !v.isEmergency && !canMove && !v.violationLogged && lane.stopAt !== null) {
        const crossed = lane.dir === 1 ? v.pos > lane.stopAt + 10 : v.pos < lane.stopAt - 10
        if (crossed) {
          v.violationLogged = true
          dispatchViolation({ type:'signalJump', roadId: v.roadId, vehicleId: v.id, vType: v.type })
        }
      }

      // Overspeed Detection
      if (modeRef.current !== 'emergency' && !v.speedViolationLogged && v.speed > SPEED_LIMIT && simRef.current) {
        v.speedViolationLogged = true
        dispatchViolation({ type:'overspeed', roadId: v.roadId, vehicleId: v.id, vType: v.type, speed: v.speed.toFixed(1) })
      }

      // Respawn
      const done = lane.dir === 1 ? v.pos > lane.end : v.pos < lane.end
      if (done) {
        v.pos   = lane.dir === 1 ? lane.start - 5 : lane.start + 5
        v.speed = v.baseSpeed * 0.4
        v.violationLogged = false
        v.speedViolationLogged = false
      }

      // ── Render vehicle ────────────────────────────────────────────────────
      let vx, vy
      if (lane.axis === 'y') { vx = lane.fixed; vy = v.pos }
      else                   { vx = v.pos;      vy = lane.fixed }

      // Skip if off canvas
      if (vx < -60 || vx > SIZE+60 || vy < -60 || vy > SIZE+60) return

      ctx.save()

      // Glow
      const glowColor = v.isEmergency ? '#ef4444'
        : (v.isOverspeed && v.speed > SPEED_LIMIT) ? '#f59e0b'
        : v.color
      ctx.shadowBlur  = v.isEmergency ? 15 : 6
      ctx.shadowColor = glowColor

      // Body
      ctx.fillStyle   = glowColor
      ctx.strokeStyle = v.border
      ctx.lineWidth   = 2
      ctx.beginPath()
      const rx = vx - v.w/2, ry = vy - v.h/2
      ctx.roundRect(rx, ry, v.w, v.h, 6)
      ctx.fill()
      ctx.stroke()

      // Windshield highlight
      ctx.shadowBlur = 0
      ctx.fillStyle  = 'rgba(255,255,255,0.4)'
      if (lane.axis === 'y' && lane.dir === 1) {
        ctx.roundRect(rx+3, ry+3, v.w-6, v.h*0.25, 2); ctx.fill()
      } else if (lane.axis === 'y' && lane.dir === -1) {
        ctx.roundRect(rx+3, ry+v.h*0.7, v.w-6, v.h*0.25, 2); ctx.fill()
      } else if (lane.axis === 'x' && lane.dir === 1) {
        ctx.roundRect(rx+v.w*0.7, ry+3, v.w*0.25, v.h-6, 2); ctx.fill()
      } else {
        ctx.roundRect(rx+3, ry+3, v.w*0.25, v.h-6, 2); ctx.fill()
      }

      // Label
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      ctx.font      = `black ${Math.min(v.w, v.h) * 0.4}px "Outfit"`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(v.label[0], vx, vy)

      // Emergency flashing lights
      if (v.isEmergency) {
        const flashOn = Math.sin(tick * 0.2 + v.flashPhase) > 0
        const lightR  = 5
        ctx.shadowBlur  = 15
        ctx.shadowColor = flashOn ? '#ef4444' : '#3b82f6'
        ctx.fillStyle   = flashOn ? '#ef4444' : '#3b82f6'
        ctx.beginPath()
        ctx.arc(vx - v.w*0.3, vy - v.h/2 + 6, lightR, 0, Math.PI*2)
        ctx.fill()
        ctx.fillStyle = flashOn ? '#3b82f6' : '#ef4444'
        ctx.beginPath()
        ctx.arc(vx + v.w*0.3, vy - v.h/2 + 6, lightR, 0, Math.PI*2)
        ctx.fill()
      }

      // Bounding box for violations
      if (simRef.current && modeRef.current === 'violation' && (v.violationLogged || v.speedViolationLogged)) {
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#ef4444'
        ctx.lineWidth = 2
        ctx.setLineDash([4, 2])
        ctx.strokeRect(vx - v.w/2 - 8, vy - v.h/2 - 8, v.w + 16, v.h + 16)
        ctx.setLineDash([])
      }

      ctx.restore()
    })

    frameRef.current = requestAnimationFrame(animate)
  }, [dispatchViolation])

  // Start / stop animation
  useEffect(() => {
    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [animate])

  // ── Traffic light helper ──────────────────────────────────────────────────
  const TrafficLight = ({ roadId, x, y }) => {
    const isThisRoad = activeRoad === roadId || activeDestinations.includes(roadId)
    const red    = !isThisRoad || signalState === 'Red'
    const yellow = isThisRoad  && signalState === 'Yellow'
    const green  = isThisRoad  && signalState === 'Green'
    return (
      <g>
        <rect x={x} y={y} width={20} height={58} rx={6} fill="#1e293b" stroke="#334155" strokeWidth={1.5}/>
        <circle cx={x+10} cy={y+12} r={7} fill={red    ? '#ef4444' : '#2d1a1a'} style={{ filter: red ? 'drop-shadow(0 0 8px #ef4444)' : 'none' }}/>
        <circle cx={x+10} cy={y+29} r={7} fill={yellow ? '#f59e0b' : '#2d251a'} style={{ filter: yellow ? 'drop-shadow(0 0 8px #f59e0b)' : 'none' }}/>
        <circle cx={x+10} cy={y+46} r={7} fill={green  ? '#10b981' : '#1a2d24'} style={{ filter: green ? 'drop-shadow(0 0 14px #10b981)' : 'none' }}/>
      </g>
    )
  }

  return (
    <div className="relative rounded-[2.5rem] overflow-hidden border-8 border-emerald-100/20 shadow-2xl"
         style={{ width: SIZE, height: SIZE, background:'#cbd5e1' }}>

      {/* ── Camera-flash overlay when violation ─────────────────────────── */}
      <AnimatePresence>
        {cameraActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0, 0.3, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, times:[0,0.1,0.3,0.5,1] }}
            className="absolute inset-0 z-40 pointer-events-none bg-indigo-50/60/20"
          />
        )}
      </AnimatePresence>

      {/* ── Static road structure (SVG + positioned divs) ────────────────── */}
      <svg width={SIZE} height={SIZE} className="absolute inset-0" style={{ zIndex:1 }}>
        <defs>
          <pattern id="roadTexture" patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" fill="#334155"/>
            <circle cx="2" cy="2" r="0.8" fill="#475569" opacity="0.3"/>
          </pattern>
        </defs>

        {/* Surrounding landscape */}
        <rect x={0} y={0} width={SIZE} height={SIZE} fill="#f1f5f9"/>

        {/* Sidewalks */}
        <rect x={JX1-12} y={0} width={RW+24} height={JY1-12} fill="#e2e8f0" rx={8}/>
        <rect x={JX1-12} y={JY2+12} width={RW+24} height={JY1-12} fill="#e2e8f0" rx={8}/>
        <rect x={0} y={JY1-12} width={JX1-12} height={RW+24} fill="#e2e8f0" rx={8}/>
        <rect x={JX2+12} y={JY1-12} width={JX1-12} height={RW+24} fill="#e2e8f0" rx={8}/>

        {/* Roads */}
        <rect x={JX1} y={0}    width={RW} height={JY1} fill="url(#roadTexture)"/>
        <rect x={JX1} y={JY2}  width={RW} height={JY1} fill="url(#roadTexture)"/>
        <rect x={0}    y={JY1} width={JX1} height={RW}  fill="url(#roadTexture)"/>
        <rect x={JX2}  y={JY1} width={JX1} height={RW}  fill="url(#roadTexture)"/>
        <rect x={JX1} y={JY1} width={RW} height={RW} fill="url(#roadTexture)"/>

        {/* Junction box markings */}
        <rect x={JX1+10} y={JY1+10} width={RW-20} height={RW-20}
              fill="none" stroke="#f59e0b" strokeWidth={3} strokeDasharray="10,6" opacity={0.4}/>

        {/* Lane dividers */}
        <line x1={CX} y1={0} x2={CX} y2={JY1} stroke="white" strokeWidth={2} strokeDasharray="16,10" opacity={0.3}/>
        <line x1={CX} y1={JY2} x2={CX} y2={SIZE} stroke="white" strokeWidth={2} strokeDasharray="16,10" opacity={0.3}/>
        <line x1={0} y1={CY} x2={JX1} y2={CY} stroke="white" strokeWidth={2} strokeDasharray="16,10" opacity={0.3}/>
        <line x1={JX2} y1={CY} x2={SIZE} y2={CY} stroke="white" strokeWidth={2} strokeDasharray="16,10" opacity={0.3}/>

        {/* Stop lines */}
        <line x1={JX1} y1={JY1-STOP_OFFSET} x2={JX2} y2={JY1-STOP_OFFSET} stroke="white" strokeWidth={4} opacity={0.9}/>
        <line x1={JX1} y1={JY2+STOP_OFFSET} x2={JX2} y2={JY2+STOP_OFFSET} stroke="white" strokeWidth={4} opacity={0.9}/>
        <line x1={JX2+STOP_OFFSET} y1={JY1} x2={JX2+STOP_OFFSET} y2={JY2} stroke="white" strokeWidth={4} opacity={0.9}/>
        <line x1={JX1-STOP_OFFSET} y1={JY1} x2={JX1-STOP_OFFSET} y2={JY2} stroke="white" strokeWidth={4} opacity={0.9}/>

        {/* Traffic lights */}
        <TrafficLight roadId="North" x={JX2+10} y={JY1-70} />
        <TrafficLight roadId="South" x={JX1-30} y={JY2+10} />
        <TrafficLight roadId="East"  x={JX2+10} y={JY2-10} />
        <TrafficLight roadId="West"  x={JX1-30} y={JY1+10} />

        {/* Road labels */}
        {[
          { id:'North', x: CX, y: 30 },
          { id:'South', x: CX, y: SIZE-30 },
          { id:'East',  x: SIZE-30, y: CY, rot:90 },
          { id:'West',  x: 30, y: CY, rot:-90 },
        ].map(({ id, x, y, rot }) => {
          const active = activeRoad === id || activeDestinations.includes(id)
          return (
            <text key={id} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
                  transform={rot ? `rotate(${rot},${x},${y})` : ''}
                  fill={active ? '#4f46e5' : '#94a3b8'}
                  fontSize={14} fontWeight="900" fontFamily="Outfit"
                  style={{ letterSpacing:'0.1em', transition:'all 0.3s ease' }}>
              {id.toUpperCase()}
            </text>
          )
        })}
      </svg>

      <canvas ref={canvasRef} width={SIZE} height={SIZE} className="absolute inset-0" style={{ zIndex: 2 }} />

      {/* Violation Popup */}
      <AnimatePresence>
        {violationFlash && (
          <motion.div
            initial={{ opacity:0, scale:0.8, y:20 }} animate={{ opacity:1, scale:1, y:0 }} exit={{ opacity:0, scale:0.8, y:20 }}
            className="absolute z-50 bottom-12 left-1/2 -translate-x-1/2 w-full max-w-[320px] px-6"
          >
            <div className={`p-4 rounded-2xl border-2 flex flex-col gap-1 shadow-2xl backdrop-blur-md ${violationFlash.type === 'signalJump' ? 'bg-rose-600/90 border-rose-400 text-white' : 'bg-amber-500/90 border-amber-300 text-slate-900'}`}>
              <div className="flex items-center gap-3 font-black text-xs tracking-widest">
                <span className="text-xl">{violationFlash.type === 'signalJump' ? '❌' : '⚡'}</span>
                {violationFlash.label}
              </div>
              <div className="text-[10px] font-bold opacity-90 mt-1 uppercase flex gap-4">
                <span>FINE: ₹{violationFlash.fine}</span>
                <span>LOC: {violationFlash.road}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-4 left-6 z-10 flex flex-col gap-1">
        <div className="text-[10px] font-black text-indigo-600 tracking-[0.2em] uppercase">Live Junction Feed</div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
          <div className="text-[11px] font-bold text-slate-700">{isSimulating ? 'STREAMING' : 'PAUSED'}</div>
        </div>
      </div>
    </div>
  )
}

export default JunctionView
