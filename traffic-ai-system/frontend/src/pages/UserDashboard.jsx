import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BENGALURU_ZONES = [
  { id: 'silkboard', name: 'Silk Board Junction', x: 65, y: 80, score: 92, status: 'Severe' },
  { id: 'marathahalli', name: 'Marathahalli Bridge', x: 85, y: 45, score: 82, status: 'High' },
  { id: 'krpuram', name: 'K.R. Puram Flyover', x: 75, y: 20, score: 75, status: 'High' },
  { id: 'hebbal', name: 'Hebbal Flyover', x: 45, y: 15, score: 55, status: 'Moderate' },
  { id: 'mgroad', name: 'M.G. Road', x: 35, y: 50, score: 30, status: 'Clear' },
  { id: 'koramangala', name: 'Koramangala 80ft', x: 50, y: 72, score: 65, status: 'Moderate' },
  { id: 'electronic', name: 'Electronic City', x: 80, y: 95, score: 45, status: 'Clear' },
  { id: 'jayanagar', name: 'Jayanagar', x: 30, y: 80, score: 40, status: 'Clear' },
  { id: 'whitefield', name: 'Whitefield', x: 92, y: 35, score: 60, status: 'Moderate' },
  { id: 'bellandur', name: 'Bellandur RMZ', x: 75, y: 60, score: 88, status: 'Severe' },
];

const ROADS = [
  { id: 'r1', from: 'silkboard', to: 'bellandur' },
  { id: 'r2', from: 'bellandur', to: 'marathahalli' },
  { id: 'r3', from: 'marathahalli', to: 'krpuram' },
  { id: 'r4', from: 'krpuram', to: 'hebbal' },
  { id: 'r5', from: 'mgroad', to: 'koramangala' },
  { id: 'r6', from: 'koramangala', to: 'silkboard' },
  { id: 'r7', from: 'silkboard', to: 'electronic' },
  { id: 'r8', from: 'hebbal', to: 'mgroad' },
  { id: 'r9', from: 'mgroad', to: 'jayanagar' },
  { id: 'r10', from: 'jayanagar', to: 'silkboard' },
  { id: 'r11', from: 'marathahalli', to: 'whitefield' },
  { id: 'r12', from: 'krpuram', to: 'whitefield' },
  { id: 'r13', from: 'koramangala', to: 'bellandur' },
];

const VEHICLES = Array.from({ length: 55 }).map((_, i) => ({
  id: `v-${i}`,
  road: ROADS[Math.floor(Math.random() * ROADS.length)],
  duration: Math.random() * 4 + 3,
  delay: Math.random() * 5,
  direction: Math.random() > 0.5 ? 1 : -1
}));

const TRENDS = [45, 52, 68, 85, 92, 78, 65];

const UserDashboard = ({ user, onLogout }) => {
  const [zones, setZones] = useState(BENGALURU_ZONES);
  const [time, setTime] = useState(new Date().toLocaleTimeString('en-IN'));
  const [emergency, setEmergency] = useState(null);
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' or 'planner'
  const [isMainMenuOpen, setIsMainMenuOpen] = useState(false);
  
  // Route Planner State
  const [source, setSource] = useState('');
  const [dest, setDest] = useState('');
  const [routePlan, setRoutePlan] = useState(null);

  useEffect(() => {
    const clock = setInterval(() => setTime(new Date().toLocaleTimeString('en-IN')), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    const int = setInterval(() => {
      setZones(prev => prev.map(z => {
        let variation = Math.floor(Math.random() * 12 - 6);
        let newScore = Math.max(0, Math.min(100, z.score + variation));
        let s = 'Clear';
        if(newScore >= 85) s = 'Severe';
        else if(newScore >= 70) s = 'High';
        else if(newScore >= 50) s = 'Moderate';
        return { ...z, score: newScore, status: s };
      }));
      
      // Random emergency
      if (Math.random() > 0.85) {
        const tgt = BENGALURU_ZONES[Math.floor(Math.random() * BENGALURU_ZONES.length)];
        setEmergency({ zone: tgt.name, active: true });
        setTimeout(() => setEmergency(null), 12000);
      }
    }, 4000);
    return () => clearInterval(int);
  }, []);

  const getStatusColor = (status) => {
    if (status === 'Severe') return 'bg-rose-500 shadow-rose-500 border-rose-400 text-rose-700';
    if (status === 'High') return 'bg-orange-500 shadow-orange-500 border-orange-400 text-orange-700';
    if (status === 'Moderate') return 'bg-amber-400 shadow-amber-400 border-amber-300 text-amber-700';
    return 'bg-emerald-500 shadow-emerald-500 border-emerald-400 text-emerald-700';
  };

  const calculateRoute = () => {
    if (!source || !dest || source === dest) return;
    
    // Mock routes generation
    const sourceZone = zones.find(z => z.id === source);
    const destZone = zones.find(z => z.id === dest);
    
    // Pick an intermediate clear node for recommended path, and a severe node for avoiding path
    const otherZones = zones.filter(z => z.id !== source && z.id !== dest);
    const clearNodes = otherZones.filter(z => z.score < 60);
    const severeNodes = otherZones.filter(z => z.score > 75);
    
    const recMid = clearNodes.length > 0 ? clearNodes[0] : otherZones[0];
    const avoidMid = severeNodes.length > 0 ? severeNodes[0] : otherZones[otherZones.length - 1];

    setRoutePlan({
      active: true,
      source: sourceZone,
      dest: destZone,
      recommended: [sourceZone, recMid, destZone],
      avoiding: [sourceZone, avoidMid, destZone],
      recDetails: {
        time: '18 mins',
        congestion: 'Low',
        busyPoints: 0,
        flow: 'AI Green Corridor Active'
      },
      avoidDetails: {
        time: '45 mins',
        congestion: 'Severe',
        busyPoints: 2,
        alertReason: `Heavy gridlock expected at ${avoidMid.name}.`
      }
    });
  };

  const clearRoute = () => {
    setRoutePlan(null);
    setSource('');
    setDest('');
  };

  const busiestZone = [...zones].sort((a,b) => b.score - a.score)[0];
  const avgScore = Math.floor(zones.reduce((acc, z) => acc + z.score, 0) / zones.length);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50/30 flex flex-col items-center p-4 selection:bg-indigo-500/20">
      
      {/* ── Navbar ── */}
      <nav className="w-full max-w-7xl glass-panel px-6 py-4 rounded-2xl flex flex-row justify-between items-center mb-6 mt-2 border-white shadow-soft bg-white/70 backdrop-blur-xl gap-4 z-50">
        <div className="flex items-center gap-4">
          
          {/* Main Menu Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setIsMainMenuOpen(!isMainMenuOpen)}
              className="text-3xl bg-indigo-100 hover:bg-indigo-200 p-2 rounded-xl shadow-sm border border-indigo-200 transition-colors"
            >
              🌆
            </button>
            <AnimatePresence>
              {isMainMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-16 left-0 bg-white border border-slate-200 shadow-2xl rounded-2xl w-60 overflow-hidden flex flex-col z-50 p-2"
                >
                  <div className="px-3 py-2 border-b border-slate-100 mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Navigation Menu</span>
                  </div>
                  
                  <button 
                    onClick={() => { setViewMode('dashboard'); setIsMainMenuOpen(false); }}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-colors text-left ${viewMode==='dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    📊 Insights Overview
                  </button>
                  
                  <button 
                    onClick={() => { setViewMode('planner'); setIsMainMenuOpen(false); if(!routePlan) setRoutePlan(null); }}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-colors text-left ${viewMode==='planner' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    🗺️ Route Planner
                  </button>
                  
                  <div className="my-2 border-t border-slate-100"></div>

                  <button 
                    onClick={onLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left"
                  >
                    🚪 Exit / Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">Bengaluru <span className="text-indigo-600">Digital Twin</span></h1>
            <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              Live Smart City Portal
            </p>
          </div>
        </div>

        <div className="flex flex-row items-center gap-6">
          <div className="hidden sm:block text-right">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Portal User</div>
            <div className="text-sm font-bold text-slate-700">{user?.name || 'Citizen'}</div>
          </div>
        </div>
      </nav>

      {/* ── Main Dashboard ── */}
      <div className="w-full max-w-7xl grid grid-cols-1 xl:grid-cols-12 gap-6 pb-12">
        
        {/* CENTERPIECE: DIGITAL TWIN MAP (Span 8) */}
        <div className="xl:col-span-8 glass-panel p-6 rounded-3xl border border-white shadow-lg bg-white/70 flex flex-col relative overflow-hidden min-h-[500px]">
          <div className="flex justify-between items-center z-10 relative mb-6">
            <h2 className="text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2 bg-white/80 px-4 py-2 rounded-xl shadow-sm border border-indigo-50">
              <span className="text-lg animate-pulse">🗺️</span> City Simulation Matrix
            </h2>
            <div className="flex items-center gap-4">
              {routePlan && (
                <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-3 py-1.5 rounded-full border border-indigo-200 hidden sm:block">
                  Route Optimization Overlay Active
                </span>
              )}
              <div className="text-xs font-bold text-slate-600 bg-white/80 border border-slate-200 px-3 py-1.5 rounded-full hidden sm:block">
                {time}
              </div>
            </div>
          </div>

          <div className="flex-1 w-full bg-slate-900 rounded-2xl relative overflow-hidden shadow-inner border border-slate-700/50">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            
            {/* Roads Layout */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {/* Default Roads */}
              {ROADS.map(road => {
                 const f = zones.find(z => z.id === road.from);
                 const t = zones.find(z => z.id === road.to);
                 const isRoutePlotted = routePlan !== null;
                 return (
                   <line key={road.id} x1={`${f.x}%`} y1={`${f.y}%`} x2={`${t.x}%`} y2={`${t.y}%`} stroke="#334155" strokeWidth="3" strokeLinecap="round" className={isRoutePlotted ? "opacity-30" : "opacity-100"} />
                 )
              })}

              {/* Plotted Target Routes (If Route Planner is Active) */}
              {routePlan && (
                <>
                  {/* Avoiding Path (Dashed Rose) */}
                  <line x1={`${routePlan.avoiding[0].x}%`} y1={`${routePlan.avoiding[0].y}%`} x2={`${routePlan.avoiding[1].x}%`} y2={`${routePlan.avoiding[1].y}%`} stroke="#f43f5e" strokeWidth="5" strokeDasharray="6,6" className="opacity-70 animate-[dash_2s_linear_infinite]" />
                  <line x1={`${routePlan.avoiding[1].x}%`} y1={`${routePlan.avoiding[1].y}%`} x2={`${routePlan.avoiding[2].x}%`} y2={`${routePlan.avoiding[2].y}%`} stroke="#f43f5e" strokeWidth="5" strokeDasharray="6,6" className="opacity-70 animate-[dash_2s_linear_infinite]" />
                  
                  {/* Recommended Path (Solid Glowing Emerald) */}
                  <line x1={`${routePlan.recommended[0].x}%`} y1={`${routePlan.recommended[0].y}%`} x2={`${routePlan.recommended[1].x}%`} y2={`${routePlan.recommended[1].y}%`} stroke="#10b981" strokeWidth="8" strokeOpacity="0.4" strokeLinecap="round" />
                  <line x1={`${routePlan.recommended[0].x}%`} y1={`${routePlan.recommended[0].y}%`} x2={`${routePlan.recommended[1].x}%`} y2={`${routePlan.recommended[1].y}%`} stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
                  
                  <line x1={`${routePlan.recommended[1].x}%`} y1={`${routePlan.recommended[1].y}%`} x2={`${routePlan.recommended[2].x}%`} y2={`${routePlan.recommended[2].y}%`} stroke="#10b981" strokeWidth="8" strokeOpacity="0.4" strokeLinecap="round" />
                  <line x1={`${routePlan.recommended[1].x}%`} y1={`${routePlan.recommended[1].y}%`} x2={`${routePlan.recommended[2].x}%`} y2={`${routePlan.recommended[2].y}%`} stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
                </>
              )}
            </svg>

            {/* Moving Vehicles */}
            {VEHICLES.map((v) => {
              const f = zones.find(z => z.id === v.road.from);
              const t = zones.find(z => z.id === v.road.to);
              const startX = v.direction === 1 ? f.x : t.x;
              const startY = v.direction === 1 ? f.y : t.y;
              const endX = v.direction === 1 ? t.x : f.x;
              const endY = v.direction === 1 ? t.y : f.y;
              const opacity = routePlan ? 0.2 : 1;
              
              return (
                <motion.div
                  key={v.id}
                  className={`absolute w-2 h-2 rounded-full shadow-[0_0_10px_rgba(129,140,248,0.8)]`}
                  style={{ backgroundColor: `rgba(129,140,248,${opacity})`}}
                  initial={{ left: `${startX}%`, top: `${startY}%` }}
                  animate={{ left: `${endX}%`, top: `${endY}%` }}
                  transition={{ duration: v.duration, delay: v.delay, repeat: Infinity, ease: 'linear' }}
                />
              )
            })}

            {/* Junction Nodes */}
            {zones.map(z => {
              let colorStr = getStatusColor(z.status);
              
              // Highlight source and destination if Route planner is active
              let isRouteHighlight = routePlan && (z.id === routePlan.source.id || z.id === routePlan.dest.id);
              if (isRouteHighlight) colorStr = 'bg-blue-500 border-blue-300 shadow-blue-500 text-blue-100';

              return (
                <div key={z.id} className="absolute flex flex-col items-center" style={{ left: `${z.x}%`, top: `${z.y}%`, transform: 'translate(-50%, -50%)' }}>
                  <motion.div 
                    animate={{ scale: z.status === 'Severe' && !routePlan ? [1, 1.3, 1] : 1 }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className={`w-6 h-6 rounded-full border-[3px] border-white z-10 shadow-[0_0_15px_currentColor] ${colorStr.split(' ')[0]} ${colorStr.split(' ')[1]}`}
                  >
                    {isRouteHighlight && (
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-2xl drop-shadow-md z-20">📍</span>
                    )}
                  </motion.div>
                  <div className="mt-2 bg-slate-800/80 backdrop-blur px-2 py-1 rounded border border-slate-600 text-[9px] font-black tracking-widest text-white whitespace-nowrap text-center shadow-lg">
                    {z.name}
                    {!routePlan && <div className={colorStr.split(' ')[3]}>{z.score}% Density</div>}
                  </div>
                </div>
              )
            })}

            {/* Emergency Overlay Pin */}
            <AnimatePresence>
              {emergency && !routePlan && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="absolute top-6 left-6 bg-rose-500/90 backdrop-blur px-4 py-3 rounded-2xl border border-rose-400 shadow-2xl flex items-center gap-3 z-50 pointer-events-none"
                >
                  <div className="text-2xl animate-pulse drop-shadow-md">🚑</div>
                  <div>
                    <div className="text-[10px] font-black text-rose-200 uppercase tracking-widest">Emergency Vehicle Detected</div>
                    <div className="text-sm font-bold text-white">Approaching {emergency.zone}</div>
                    <div className="text-[9px] text-rose-100 mt-0.5">AI Green Wave Override Active</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT SIDEBAR: DYNAMIC CONTENT (Span 4) */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          
          <AnimatePresence mode="wait">
            {viewMode === 'planner' ? (
              /* ── ROUTE PLANNER VIEW ── */
              <motion.div 
                key="planner"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex flex-col gap-6 w-full"
              >
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft">
                  <h3 className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="text-lg">🗺️</span> Smart Route Planner
                  </h3>

                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Source Location</label>
                      <select 
                        value={source} 
                        onChange={(e) => setSource(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none"
                      >
                        <option value="">Select Origin...</option>
                        {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Destination Location</label>
                      <select 
                        value={dest} 
                        onChange={(e) => setDest(e.target.value)}
                        className="bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none"
                      >
                        <option value="">Select Target...</option>
                        {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                      </select>
                    </div>

                    <div className="flex gap-3 mt-2">
                      <button 
                        onClick={calculateRoute}
                        disabled={!source || !dest || source === dest}
                        className="flex-1 bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-300 text-white font-black uppercase tracking-widest text-[11px] py-3.5 rounded-xl transition-all shadow-md active:scale-95 disabled:active:scale-100"
                      >
                        Calculate Routes
                      </button>
                      {routePlan && (
                        <button 
                          onClick={clearRoute}
                          className="px-4 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-500 border border-slate-200 text-lg rounded-xl transition-colors shadow-sm"
                          title="Clear Route"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Route Outputs */}
                {routePlan && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-4"
                  >
                    {/* Recommended Route Card */}
                    <div className="bg-gradient-to-br from-emerald-50 to-green-100 border border-emerald-200 rounded-3xl p-5 shadow-soft relative overflow-hidden group hover:border-emerald-400 transition-colors">
                      <div className="absolute -right-4 -bottom-6 text-7xl opacity-10 font-bold">✨</div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-100/50 px-2 py-1 rounded inline-block">Best Route</div>
                        <div className="text-xl font-black text-emerald-800">{routePlan.recDetails.time}</div>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 mb-1">{routePlan.source.name} ➔ {routePlan.dest.name}</h4>
                      <p className="text-xs text-emerald-700 font-semibold mb-3">Via {routePlan.recommended[1].name}</p>
                      
                      <div className="flex flex-wrap items-center gap-3 mt-auto">
                        <span className="text-[10px] font-bold bg-white text-emerald-600 px-2 py-1 rounded-full border border-emerald-100 shadow-sm flex items-center gap-1">🟢 Low Congestion</span>
                        <span className="text-[10px] font-bold bg-emerald-500 text-white px-2 py-1 rounded-full shadow-sm">AI Green Wave Output</span>
                      </div>
                    </div>

                    {/* Avoiding Route Card */}
                    <div className="bg-gradient-to-br from-rose-50 to-red-50 border border-rose-200 rounded-3xl p-5 shadow-soft relative overflow-hidden group hover:border-rose-400 transition-colors">
                      <div className="absolute -right-4 -bottom-6 text-7xl opacity-10 font-bold">⚠️</div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-100/50 px-2 py-1 rounded inline-block">Avoiding Path</div>
                        <div className="text-xl font-black text-rose-800">{routePlan.avoidDetails.time}</div>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 mb-1">Standard/Alternate Route</h4>
                      <p className="text-xs text-rose-700 font-semibold mb-3">Via {routePlan.avoiding[1].name}</p>
                      
                      <div className="bg-rose-100/50 border border-rose-200 p-3 rounded-xl mt-auto">
                        <div className="text-[9px] font-black text-rose-600 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <span className="text-xs">🚨</span> Avoid this route
                        </div>
                        <p className="text-xs font-semibold text-rose-900 leading-tight">
                          {routePlan.avoidDetails.alertReason} High probability of excessive signal delays.
                        </p>
                      </div>
                    </div>

                  </motion.div>
                )}
              </motion.div>
            ) : (
              /* ── DASHBOARD INSIGHTS VIEW ── */
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6 w-full"
              >
                {/* Top Info Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-soft">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 mt-1">Avg Congestion</div>
                    <div className="text-3xl font-black text-slate-800 flex items-end gap-2">
                      {avgScore}%
                      <span className={`text-sm mb-1 ${avgScore > 70 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {avgScore > 70 ? 'High' : 'Stable'}
                      </span>
                    </div>
                  </div>
                  <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-soft">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 mt-1">Active Corridors</div>
                    <div className="text-3xl font-black text-slate-800 flex items-end gap-2">
                      2 <span className="text-sm mb-1 text-emerald-500">Green Wave</span>
                    </div>
                  </div>
                </div>

                {/* Busiest Zone */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft relative overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 text-7xl opacity-5">🔥</div>
                  <h3 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4">Critically Dense Zone</h3>
                  <div>
                    <div className="text-xl font-black text-slate-800 mb-1">{busiestZone.name}</div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${busiestZone.score}%` }}
                          transition={{ duration: 1 }}
                          className="h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full"
                        />
                      </div>
                      <div className="text-sm font-bold text-rose-600">{busiestZone.score}%</div>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-4 leading-relaxed">
                      AI recommends avoiding this route. Peak delay estimated roughly 24 mins.
                    </p>
                  </div>
                </div>

                {/* Activity / Predictive Trends */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft flex-1 flex flex-col">
                  <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-6">Network Predictions</h3>
                  
                  <div className="flex items-end gap-2 h-24 mb-6 mt-auto">
                    {TRENDS.map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                          className={`w-full rounded bg-indigo-100 group-hover:bg-indigo-300 transition-colors ${i === 4 ? '!bg-indigo-500' : ''}`}
                        />
                      </div>
                    ))}
                  </div>
                  
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                     <div className="flex items-start gap-3">
                       <div className="text-lg">🔮</div>
                       <div>
                         <div className="text-[10px] font-black text-indigo-800 uppercase tracking-widest mb-1">AI Prediction</div>
                         <p className="text-xs font-semibold text-indigo-900/80">Traffic will heavily peak near Electronic City by 6:30 PM due to standard commute cycles.</p>
                       </div>
                     </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
