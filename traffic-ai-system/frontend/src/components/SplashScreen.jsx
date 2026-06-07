import { motion } from 'framer-motion'

const SplashScreen = () => (
  <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-100/50 to-green-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-primary/5 rounded-full blur-[150px] pointer-events-none" />
    
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="z-10 flex flex-col items-center text-center"
    >
      <motion.div 
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="w-28 h-28 rounded-[2rem] bg-indigo-50/60 border border-slate-100 shadow-xl flex items-center justify-center mb-10 text-6xl"
      >
        🚦
      </motion.div>
      
      <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter text-slate-800">
        Traffic<span className="text-brand-primary">AI</span>
      </h1>
      <h2 className="text-xs md:text-sm font-black text-indigo-600 tracking-[0.6em] uppercase mb-20 ml-[0.6em]">
        Next-Generation Urban Flow
      </h2>
      
      <div className="flex flex-col items-center gap-6 w-72">
        <div className="w-full h-1.5 bg-emerald-200/50 rounded-full overflow-hidden relative border border-emerald-100/40">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.5, ease: 'easeInOut' }}
            className="absolute top-0 left-0 h-full bg-brand-primary shadow-lg shadow-brand-primary/20"
          />
        </div>
        <motion.span 
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[10px] uppercase tracking-[0.3em] font-black text-brand-primary ml-[0.3em]"
        >
          Initializing Signal Matrix...
        </motion.span>
      </div>
    </motion.div>
  </div>
)

export default SplashScreen

