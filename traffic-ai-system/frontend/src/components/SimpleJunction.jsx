import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SimpleJunction = ({ activeRoad, activeDestinations = [], signalState }) => {
  const directions = [
    { id: 'North', label: 'N', arrow: '↓', x: '50%', y: '10%', flex: 'flex-col', tx: '-50%', ty: '0%' },
    { id: 'East', label: 'E', arrow: '←', x: '90%', y: '50%', flex: 'flex-row-reverse', tx: '-100%', ty: '-50%' },
    { id: 'South', label: 'S', arrow: '↑', x: '50%', y: '90%', flex: 'flex-col-reverse', tx: '-50%', ty: '-100%' },
    { id: 'West', label: 'W', arrow: '→', x: '10%', y: '50%', flex: 'flex-row', tx: '0%', ty: '-50%' },
  ];

  const checkGreen = (dirId) => {
    const isSource = activeRoad === dirId;
    const isDest = activeDestinations.includes(dirId);
    return (isSource || isDest) && signalState === 'Green';
  };

  const checkYellow = (dirId) => {
    const isSource = activeRoad === dirId;
    const isDest = activeDestinations.includes(dirId);
    return (isSource || isDest) && signalState === 'Yellow';
  };

  return (
    <div className="w-full flex justify-center py-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 shadow-inner relative overflow-hidden">
      {/* Central Junction Hub */}
      <div className="relative w-64 h-64 border-4 border-slate-600 border-dashed rounded-lg flex items-center justify-center">
        
        {/* Animated Moving Vehicles */}
        <AnimatePresence>
          {directions.map((dir) => {
            const isGreen = checkGreen(dir.id);
            if (!isGreen) return null;
            return (
              <motion.div
                key={`veh-${dir.id}`}
                initial={{ opacity: 0, scale: 0.5, [dir.id === 'North' || dir.id === 'South' ? 'y' : 'x']: dir.id === 'North' || dir.id === 'West' ? -50 : 50 }}
                animate={{ opacity: [0, 1, 0], scale: 1, [dir.id === 'North' || dir.id === 'South' ? 'y' : 'x']: dir.id === 'North' || dir.id === 'West' ? 50 : -50 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="absolute w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_15px_#34d399] z-10"
              />
            );
          })}
        </AnimatePresence>

        {directions.map((dir) => {
          const isGreen = checkGreen(dir.id);
          const isYellow = checkYellow(dir.id);
          const signalColor = isGreen ? 'bg-emerald-500 shadow-[0_0_20px_#10b981]' 
                            : isYellow ? 'bg-amber-500 shadow-[0_0_20px_#f59e0b]' 
                            : 'bg-rose-500 shadow-[0_0_10px_#be123c] opacity-50';

          return (
            <div
              key={dir.id}
              className={`absolute flex ${dir.flex} items-center justify-center gap-3 transition-all duration-300`}
              style={{
                left: dir.x,
                top: dir.y,
                transform: `translate(${dir.tx}, ${dir.ty})`,
              }}
            >
              {/* Label */}
              <div className="text-white font-black text-sm tracking-widest">{dir.label}</div>

              {/* Traffic Light */}
              <div className="w-6 h-6 rounded-full border-2 border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden">
                <motion.div 
                  layout 
                  className={`w-full h-full ${signalColor} transition-colors duration-300`} 
                />
              </div>

              {/* Arrow */}
              <motion.div 
                animate={{ scale: isGreen ? 1.2 : 1, opacity: isGreen ? 1 : 0.4 }}
                className={`text-3xl font-black ${isGreen ? 'text-emerald-400' : 'text-slate-500'}`}
              >
                {dir.arrow}
              </motion.div>
            </div>
          );
        })}

        <div className="absolute text-[9px] text-slate-500 font-mono tracking-widest uppercase text-center mt-20">
          Sync Loop Active
        </div>
      </div>
    </div>
  );
};

export default SimpleJunction;
