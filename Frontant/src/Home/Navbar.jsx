import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  UserCheck,
  BarChart3,
  Menu,
  X,
  Cpu,
  Activity,
  Users,
  Palette,
} from "lucide-react";
import { useTheme } from "../ThemeContext";

function Navbar({
  modelName = "Attendance v1.0",
  systemOnline = true,
  fps = 0,
  present = 120,
  absent = 8,
  accuracy = 98.5,
}) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const themes = [
    { id: "blue", color: "bg-blue-600", label: "Corporate" },
    { id: "emerald", color: "bg-emerald-600", label: "Modern" },
    { id: "rose", color: "bg-rose-600", label: "Elegant" },
    { id: "amber", color: "bg-amber-600", label: "Warm" },
    { id: "purple", color: "bg-purple-600", label: "Creative" },
    { id: "midnight", color: "bg-slate-900", label: "Midnight" },
  ];

  // Enhanced active state with text glow
  const isActive = (path) => location.pathname === path;

  const routes = [
    { name: "Home", path: "/" },
    { name: "Dashboard", path: "/dashboard", icon: <BarChart3 className="w-4 h-4" /> },
    { name: "Mark Attendance", path: "/attendance", icon: <UserCheck className="w-4 h-4" /> },
    { name: "Add Student", path: "/add-student", icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <nav className="relative z-50 font-sans select-none">
      {/* 1. BACKGROUND LAYER: Clean Glassmorphism */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-md overflow-hidden" />

      {/* 2. MAIN NAV BAR */}
      <div className="relative border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
        
        {/* LOGO SECTION */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 group cursor-pointer"
        >
          <div className="relative">
            <ShieldCheck className="w-8 h-8 text-primary transition-transform group-hover:scale-110" />
            <div className="absolute inset-0 bg-primary/10 blur-lg rounded-full" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              SMART<span className="text-primary">ATTENDANCE</span>
            </h1>
            <div className="flex items-center gap-2">
              <span className="h-[1px] w-4 bg-primary/20" />
              <p className="text-[9px] tracking-widest text-slate-400 font-bold uppercase">
                {modelName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden md:flex items-center gap-2">
          {routes.map((route) => (
            <Link
              key={route.path}
              to={route.path}
              className={`relative px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center gap-2 group
                ${isActive(route.path) ? "text-primary" : "text-slate-500 hover:text-slate-900"}`}
            >
              {route.icon}
              <span className="relative z-10">{route.name}</span>
              
              {/* Active Underline Glow */}
              {isActive(route.path) && (
                <motion.div 
                  layoutId="activeNav"
                  className="absolute bottom-0 left-0 w-full h-[2px] bg-primary"
                />
              )}
              
              {/* Hover Background Shimmer */}
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 rounded-lg transition-opacity duration-300" />
            </Link>
          ))}
        </div>

        {/* STATS PANEL: COMPACT & NEON */}
        <div className="hidden lg:flex items-center gap-5 pl-6 border-l border-white/10">
          {/* Status Indicator */}
          <div className="flex flex-col items-end">
             <div className={`flex items-center gap-2 px-2 py-1 rounded-full bg-black/40 border ${systemOnline ? "border-green-500/30" : "border-red-500/30"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${systemOnline ? "bg-green-400 animate-pulse shadow-[0_0_8px_#4ade80]" : "bg-red-400"}`} />
                <span className={`text-[9px] font-black ${systemOnline ? "text-green-400" : "text-red-400"}`}>
                   {systemOnline ? "LIVE" : "OFFLINE"}
                </span>
             </div>
          </div>

          {/* Performance Meter */}
          <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
             <div className="flex items-center gap-2">
               <Activity className="w-3.5 h-3.5 text-primary" />
               <span className="text-primary font-bold">{fps.toFixed(0)}<span className="text-[8px] ml-0.5 opacity-50">FPS</span></span>
             </div>
             <div className="flex items-center gap-2">
               <UserCheck className="w-3.5 h-3.5 text-green-500" />
               <span className="text-green-600 font-bold">{present}</span>
             </div>
             <div className="flex items-center gap-2">
               <Users className="w-3.5 h-3.5 text-red-500" />
               <span className="text-red-600 font-bold">{absent}</span>
             </div>
             <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
               <Cpu className="w-3.5 h-3.5 text-primary" />
               <span className="text-primary font-bold">{accuracy}%</span>
             </div>
          </div>
        </div>

        {/* THEME SWITCHER & SEARCH */}
        <div className="hidden lg:flex items-center gap-4 border-l border-slate-200 pl-6">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-full border border-slate-200">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`w-6 h-6 rounded-full transition-all duration-300 transform hover:scale-110 flex items-center justify-center
                  ${t.color} ${theme === t.id ? "ring-2 ring-white ring-offset-2 ring-offset-slate-100" : "opacity-40 hover:opacity-100"}`}
                title={t.label}
              >
                {theme === t.id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
              </button>
            ))}
          </div>
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden relative p-2 text-slate-500 hover:text-primary transition-colors"
        >
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
            {open ? <X size={28} /> : <Menu size={28} />}
          </motion.div>
        </button>
      </div>

      {/* MOBILE DROPDOWN */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="w-full h-[1px] bg-primary/20" />
            
            <div className="px-8 py-10 flex flex-col gap-4">
              {routes.map((route, idx) => (
                <motion.div
                  key={route.path}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.08 }}
                >
                    <Link
                    to={route.path}
                    onClick={() => setOpen(false)}
                    className={`text-xl font-bold uppercase tracking-tight flex items-center justify-between transition-all
                      ${isActive(route.path) ? "text-primary" : "text-slate-400 hover:text-slate-900"}`}
                  >
                    {route.name}
                    {isActive(route.path) && <div className="w-2 h-2 bg-primary rounded-full" />}
                  </Link>
                </motion.div>
              ))}

              {/* Mobile Stats Summary */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-8 pt-8 border-t border-slate-100 grid grid-cols-2 gap-6"
              >
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">System Status</p>
                  <p className={`text-xs font-bold ${systemOnline ? "text-green-600" : "text-red-600"}`}>
                    {systemOnline ? "WORKING" : "OFFLINE"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Accuracy</p>
                  <p className="text-xs text-primary font-bold">{accuracy}% SCORE</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default Navbar;