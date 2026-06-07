import React from 'react';
import { motion } from 'framer-motion';

const RoleSelectionScreen = ({ onRoleSelect }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-emerald-50 via-white to-green-100">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="text-6xl mb-4">🚦</div>
        <h1 className="text-4xl font-black text-slate-800 tracking-tight">Smart Traffic<span className="text-emerald-500">AI</span></h1>
        <p className="text-slate-500 font-medium mt-2">Select your portal to continue</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
        <motion.div 
          whileHover={{ y: -5, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onRoleSelect('user')}
          className="glass-panel p-8 rounded-2xl cursor-pointer border border-emerald-100 shadow-soft flex flex-col items-center justify-center gap-4 text-center group bg-white/60 hover:bg-white"
        >
          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center text-4xl group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300">
            👤
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Public User</h2>
          <p className="text-slate-500 text-sm">View live traffic updates, active green signals, and public announcements.</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onRoleSelect('management')}
          className="glass-panel p-8 rounded-2xl cursor-pointer border border-emerald-100 shadow-soft flex flex-col items-center justify-center gap-4 text-center group bg-white/60 hover:bg-white"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-4xl group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300">
            🛡️
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Management</h2>
          <p className="text-slate-500 text-sm">Access system controls, AI network overrides, and detailed analytics.</p>
        </motion.div>
      </div>
    </div>
  );
};

export default RoleSelectionScreen;
