import React, { useState } from "react";
import API from "./Api/api";
import {
  Camera,
  Loader2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity,
  ShieldCheck,
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function Attendance() {
  const [lectureId, setLectureId] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);

  const startAttendance = async () => {
    if (!lectureId) {
      setStatus({
        type: "error",
        text: "Please enter a valid Lecture ID.",
      });
      return;
    }

    setLoading(true);
    setSessionActive(true);
    setStatus({
      type: "info",
      text: "Starting face recognition...",
    });

    try {
      // Logic remains untouched as per your backend route
      await API.post(`/mark-attendance/${lectureId}`);

      setStatus({
        type: "success",
        text: "Attendance session completed successfully.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        text:
          err.response?.data?.detail ||
          "Camera connection failed. Please check your camera.",
      });
    } finally {
      setLoading(false);
      setSessionActive(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 relative overflow-hidden font-sans">
      
      <div className="absolute top-0 left-0 w-full h-1 bg-primary/20" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-10 shadow-xl text-slate-800 relative"
      >
        {/* SCANNING LINE ANIMATION (Active only during session) */}
        {sessionActive && (
          <motion.div 
            initial={{ top: "0%" }}
            animate={{ top: "100%" }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="absolute left-0 right-0 h-1 bg-primary/20 z-20"
          />
        )}

        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
              <Camera size={32} className={`${sessionActive ? "text-primary animate-pulse" : "text-slate-400"}`} />
            </div>
            {sessionActive && (
               <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></span>
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
            Face Recognition
          </h2>
          <p className="text-[10px] text-primary font-bold tracking-widest uppercase mt-1">
            Real-time Attendance
          </p>
        </div>

        <div className="relative mb-6">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Cpu size={16} />
          </div>
          <input
            type="number"
            placeholder="ENTER LECTURE ID"
            value={lectureId}
            onChange={(e) => setLectureId(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-primary transition-all placeholder:text-slate-400 font-bold"
          />
        </div>

        <div className="mb-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-amber-600 uppercase tracking-widest">Hardware Access</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Ensure your camera is working and clearly shows your face. Press <span className="text-slate-900 font-bold">ESC</span> on your keyboard to stop.
              </p>
            </div>
          </div>
        </div>

        {/* STATUS MESSAGE */}
        <div className="min-h-[50px] mb-4">
          <AnimatePresence mode="wait">
            {status && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={`rounded-xl border p-4 text-xs font-bold flex items-center gap-3 ${
                  status.type === "success" ? "border-green-200 bg-green-50 text-green-700" :
                  status.type === "error" ? "border-red-200 bg-red-50 text-red-700" :
                  "border-primary-soft bg-primary-soft text-primary"
                }`}
              >
                {status.type === "success" && <CheckCircle size={18} />}
                {status.type === "error" && <XCircle size={18} />}
                {status.type === "info" && <Loader2 size={18} className="animate-spin" />}
                {status.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={startAttendance}
          disabled={loading}
          className={`group w-full rounded-2xl py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all relative overflow-hidden shadow-md ${
            loading
              ? "bg-slate-100 cursor-not-allowed text-slate-400"
              : "bg-primary text-white hover:bg-primary-hover active:scale-95"
          }`}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <ShieldCheck size={18} />
              Start Attendance
            </>
          )}
        </button>

        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center text-[9px] text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <Activity size={10} className={sessionActive ? "text-green-500" : ""} />
            <span>Status: {sessionActive ? "Scanning" : "Ready"}</span>
          </div>
          <span>Version 2.0.4</span>
        </div>
      </motion.div>
    </div>
  );
}

export default Attendance;