import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const generateAnalyticsData = () => {
  const data = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Simulation logic to build realistic looking trend
    const base = 2000 + Math.sin(i * 0.5) * 1000 + (Math.random() * 500 - 250);
    const count = Math.floor(Math.max(800, base));
    const density = +(count / 40).toFixed(1);

    const directions = {
      North: Math.floor(count * (0.25 + Math.random() * 0.1)),
      South: Math.floor(count * (0.20 + Math.random() * 0.1)),
      East: Math.floor(count * (0.15 + Math.random() * 0.1)),
      West: Math.floor(count * (0.20 + Math.random() * 0.1))
    };

    // Fix remainder spread perfectly
    const totalAssigned = Object.values(directions).reduce((a, b) => a + b, 0);
    directions.North += (count - totalAssigned);

    data.push({
      date: dateStr,
      fullDate: d.toLocaleDateString(),
      dayName,
      count,
      density,
      directions
    });
  }
  return data;
};

const AnalyticsPage = ({ onNavigate }) => {
  const [data] = useState(generateAnalyticsData);
  const [metric, setMetric] = useState('count'); // 'count' or 'density'
  const [selectedDay, setSelectedDay] = useState(data[data.length - 1]);

  const handleChartClick = (state) => {
    if (state && state.activePayload && state.activePayload.length > 0) {
      setSelectedDay(state.activePayload[0].payload);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 text-slate-800 font-sans" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)' }}>
      
      {/* Navbar equivalent */}
      <nav className="max-w-[1500px] mx-auto bg-emerald-50/80 backdrop-blur-md border border-emerald-100 rounded-[2rem] px-8 py-5 shadow-sm flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <span className="text-2xl">📈</span>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-800 leading-none">
            Traffic<span className="text-emerald-500">AI</span> <span className="text-emerald-600">Analytics</span>
          </h1>
        </div>
        <button 
          onClick={() => onNavigate('dashboard')}
          className="bg-white text-emerald-600 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          ← Back to Dashboard
        </button>
      </nav>

      {/* Main Container */}
      <div className="max-w-[1500px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Graph */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-emerald-50/90 backdrop-blur-md p-8 rounded-[2.5rem] shadow-soft border border-emerald-100 h-[600px] flex flex-col">
            <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
              <h2 className="text-sm font-black text-emerald-800 uppercase tracking-widest flex items-center gap-2">
                <span className="text-lg">📅</span> 30-Day Historical Trend
              </h2>
              
              <div className="flex bg-emerald-200/50 p-1.5 rounded-2xl">
                <button 
                  onClick={() => setMetric('count')}
                  className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${metric === 'count' ? 'bg-white text-emerald-600 shadow-sm' : 'text-emerald-700/60 hover:text-emerald-800'}`}
                >
                  Vehicle Flow
                </button>
                <button 
                  onClick={() => setMetric('density')}
                  className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${metric === 'density' ? 'bg-white text-emerald-600 shadow-sm' : 'text-emerald-700/60 hover:text-emerald-800'}`}
                >
                  Density (%)
                </button>
              </div>
            </div>

            <div className="flex-1 w-full min-h-0 bg-white/40 p-4 rounded-3xl border border-emerald-100/50 cursor-pointer">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} onClick={handleChartClick} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#a7f3d0" strokeOpacity={0.5} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#047857', fontSize: 10, fontWeight: 'bold' }}
                    dy={10}
                    minTickGap={30}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#047857', fontSize: 10, fontWeight: 'bold' }}
                    width={50}
                    dx={-10}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: 'rgba(255,255,255,0.95)', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                    itemStyle={{ color: '#065f46', fontWeight: '900', fontSize: '14px' }}
                    labelStyle={{ color: '#059669', marginBottom: '8px', fontWeight: '900', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.1em' }}
                    cursor={{ stroke: '#10b981', strokeWidth: 2, strokeDasharray: '4 4' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey={metric} 
                    stroke="#059669" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorMetric)" 
                    activeDot={{ r: 8, strokeWidth: 3, stroke: '#fff', fill: '#059669' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <p className="text-center text-[10px] text-emerald-600/80 font-black uppercase tracking-[0.2em] mt-6">
              👆 Click directly on the graph peaks to inspect deep dive daily analytics
            </p>
          </div>
        </div>

        {/* Right Column: Daily Breakdown */}
        <div className="lg:col-span-1">
          <AnimatePresence mode="wait">
            <motion.div 
              key={selectedDay.date}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-emerald-50/90 backdrop-blur-md p-8 rounded-[2.5rem] shadow-soft border border-emerald-100 h-full flex flex-col"
            >
              <div className="mb-8 bg-white/60 p-5 rounded-3xl border border-emerald-100/50">
                <h3 className="text-3xl font-black text-emerald-900 mb-1">{selectedDay.date}</h3>
                <p className="text-xs uppercase tracking-[0.2em] font-black text-emerald-600/70">{selectedDay.dayName} • {selectedDay.fullDate}</p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="bg-emerald-500 text-white p-5 rounded-3xl shadow-lg shadow-emerald-500/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-50 mb-2">Total System Flow (24h)</div>
                  <div className="text-4xl font-black">{selectedDay.count.toLocaleString()}</div>
                </div>

                <div className="bg-white/80 p-5 rounded-3xl border border-emerald-100 flex items-center justify-between">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-800">Critical Density Avg</div>
                  <div className="text-xl font-black text-emerald-600">{selectedDay.density}%</div>
                </div>
              </div>

              <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <span className="text-lg">🧭</span> Deep Directional Breakdown
              </h4>
              <div className="grid grid-cols-2 gap-4 flex-1">
                {Object.entries(selectedDay.directions).map(([dir, val]) => {
                  const arrow = dir === 'North' ? '↓' : dir === 'South' ? '↑' : dir === 'East' ? '←' : '→';
                  return (
                    <div key={dir} className="bg-white/60 p-5 rounded-3xl border border-emerald-100 flex flex-col justify-center items-center text-center gap-2 group hover:bg-white transition-colors cursor-default">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-black mb-1 group-hover:scale-110 transition-transform">
                        {arrow}
                      </div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600/70">{dir}</div>
                      <div className="text-xl font-black text-emerald-900">{val.toLocaleString()}</div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
