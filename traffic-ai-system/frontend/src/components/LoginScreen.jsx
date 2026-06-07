import { useState } from 'react'
import { motion } from 'framer-motion'

const LoginScreen = ({ onLogin }) => {
  const [username, setUsername]   = useState('')
  const [password, setPassword]   = useState('')
  const [loginError, setLoginError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username === 'admin' && password === 'traffic123') {
      onLogin()
    } else {
      setLoginError('Invalid Access Credentials')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-primary/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-secondary/10 rounded-full blur-[100px] pointer-events-none" style={{ animationDelay: '1s' }} />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-10 md:p-14 rounded-[2.5rem] border-emerald-100/60 shadow-vibrant max-w-lg w-full text-center relative z-10"
      >
        <div className="w-20 h-20 mx-auto mb-8 bg-brand-primary/10 border border-brand-primary/20 rounded-3xl flex items-center justify-center shadow-sm">
          <span className="text-4xl">🔐</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-800 mb-3">
          Traffic<span className="text-brand-primary">AI</span> <span className="text-brand-secondary">System</span>
        </h1>
        <p className="text-blue-600 text-xs font-bold tracking-widest uppercase mb-10">
          Intelligent Urban Management Portal
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-left">
          <div className="flex flex-col gap-2">
            <label className="text-[11px] uppercase tracking-widest text-blue-600 font-black ml-1">Operator ID</label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="bg-blue-50/60 border border-slate-200 focus:border-brand-primary focus:bg-indigo-50/60 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 rounded-2xl px-5 py-4 text-slate-800 placeholder-slate-400 transition-all font-bold text-sm shadow-inner"
              placeholder="Username"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[11px] uppercase tracking-widest text-blue-600 font-black ml-1">Secure Passcode</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="bg-blue-50/60 border border-slate-200 focus:border-brand-primary focus:bg-indigo-50/60 focus:outline-none focus:ring-4 focus:ring-brand-primary/10 rounded-2xl px-5 py-4 text-slate-800 placeholder-slate-400 transition-all font-bold tracking-widest text-sm shadow-inner"
              placeholder="••••••••"
            />
          </div>
          
          {loginError && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-rose-50 border border-rose-100 text-rose-600 text-[11px] text-center py-3 rounded-xl uppercase tracking-widest font-black shadow-sm"
            >
              ⚠️ {loginError}
            </motion.div>
          )}

          <button
            type="submit"
            className="mt-6 w-full bg-brand-primary hover:bg-brand-primary/90 text-white py-4 rounded-2xl font-black tracking-[0.2em] text-xs uppercase transition-all shadow-xl shadow-brand-primary/20 active:scale-95"
          >
            Authenticate Portal
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-100">
          <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">
            Secure access controlled by AI Monitoring
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default LoginScreen
