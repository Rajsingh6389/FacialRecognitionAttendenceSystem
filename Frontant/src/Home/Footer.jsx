import { Cpu, Activity, Camera, AlertTriangle, Wifi, Users, UserCheck, Terminal } from "lucide-react";
import { motion } from "framer-motion";

function Footer({
  modelName = "Attendance v1.0",
  systemOnline = true,
  fps = 24.5,
  cameraOnline = true,
  violations = 0,
  backendOnline = true,
  present = 120,
  absent = 8,
  accuracy = 98.5,
  author = "Raj Singh",
}) {
  return (
    <footer className="fixed bottom-0 left-0 w-full z-50 font-sans h-[50px] overflow-hidden">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-md border-t border-slate-200" />

      <div className="relative h-full px-4 flex items-center justify-between text-[10px] tracking-widest uppercase font-bold text-slate-600">
        
        {/* --- LEFT: STATUS --- */}
        <div className="flex items-center gap-4 border-r border-slate-200 pr-4">
          <div className="flex items-center gap-2 text-primary">
            <Cpu className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">{modelName}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <Terminal className="w-3 h-3" />
            <span className="hidden lg:inline">Core: V4.0</span>
          </div>
        </div>

        {/* --- CENTER: TELEMETRY CLUSTER --- */}
        <div className="flex flex-1 justify-center items-center gap-3 md:gap-8 overflow-hidden">
          
          {/* System Health */}
          <div className="flex items-center gap-4">
             <span className={`flex items-center gap-1.5 ${systemOnline ? "text-green-600" : "text-red-600"}`}>
              <Activity className={`w-3 h-3 ${systemOnline ? "animate-pulse" : ""}`} />
              <span className="hidden sm:inline">{systemOnline ? "Online" : "Offline"}</span>
            </span>
            <span className="text-primary border-x border-slate-100 px-4">{fps.toFixed(1)} FPS</span>
          </div>

          {/* Attendance Stats */}
          <div className="hidden md:flex items-center gap-6 text-slate-400">
            <div className="flex items-center gap-1.5">
              <UserCheck className="w-3 h-3 text-green-600" />
              <span>P: {present}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3 h-3 text-red-600" />
              <span>A: {absent}</span>
            </div>
            <div className="flex items-center gap-1.5 text-primary">
              <span className="bg-primary-soft px-1.5 py-0.5 rounded border border-primary-soft">ACC: {accuracy}%</span>
            </div>
          </div>

          {/* Connection Status */}
          <div className="hidden lg:flex items-center gap-4 text-slate-400">
            <span className={cameraOnline ? "text-green-600/70" : "text-red-600"}>
              <Camera className="w-3 h-3" />
            </span>
            <span className={backendOnline ? "text-primary/70" : "text-red-600"}>
              <Wifi className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* --- RIGHT: AUTHOR --- */}
        <div className="flex items-center gap-4 border-l border-slate-200 pl-4">
          {violations > 0 && (
            <div className="flex items-center gap-1 text-red-600 animate-bounce">
              <AlertTriangle className="w-3 h-3" />
              <span className="hidden md:inline">{violations} Review Tasks</span>
            </div>
          )}
          <div className="text-right">
            <div className="text-[8px] text-slate-400 leading-none">Developer</div>
            <div className="text-primary font-bold">{author}</div>
          </div>
        </div>

      </div>
    </footer>
  );
}

export default Footer;