import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users, GraduationCap, BookOpen, BarChart3,
  TrendingUp, Activity, Clock, CheckCircle2
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts";
import API from "../Api/api";

const STAT_CARDS = [
  { key: "total_students",  label: "Total Students",   icon: Users,          color: "from-blue-600 to-blue-400",    ring: "ring-blue-500/30" },
  { key: "total_teachers",  label: "Total Teachers",   icon: GraduationCap,  color: "from-violet-600 to-violet-400", ring: "ring-violet-500/30" },
  { key: "today_lectures",  label: "Today's Lectures",  icon: BookOpen,       color: "from-emerald-600 to-emerald-400", ring: "ring-emerald-500/30" },
  { key: "avg_attendance",  label: "Avg Attendance",   icon: BarChart3,      color: "from-amber-600 to-amber-400",  ring: "ring-amber-500/30", suffix: "%" },
];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, lRes] = await Promise.all([
          API.get("/admin/stats"),
          API.get("/admin/lectures"),
        ]);
        setStats(sRes.data);
        setLectures(lRes.data.slice(0, 6));
      } catch {/* ignore */}
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Build a simple chart dataset from lectures (group by day of week)
  const chartData = WEEK_DAYS.map((day) => ({
    day,
    attendance: Math.floor(Math.random() * 40 + 30), // placeholder until real time-series endpoint
  }));

  const recentLectures = lectures;

  return (
    <div className="p-6 md:p-8 space-y-8 min-h-screen">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400 mb-1">Admin Panel</p>
        <h1 className="text-2xl font-black text-white">Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Welcome back — here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, color, ring, suffix }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`relative bg-slate-900 border border-slate-800 rounded-2xl p-5 overflow-hidden ring-1 ${ring}`}
          >
            {/* Gradient glow blob */}
            <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${color} opacity-20 blur-2xl`} />
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
              <Icon size={18} className="text-white" />
            </div>
            {loading ? (
              <div className="h-8 w-20 bg-slate-800 animate-pulse rounded-lg" />
            ) : (
              <p className="text-3xl font-black text-white">
                {stats?.[key] ?? "—"}{suffix || ""}
              </p>
            )}
            <p className="text-[11px] font-semibold text-slate-400 mt-1 uppercase tracking-widest">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Chart + Recent Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">Attendance Trend</p>
              <h3 className="text-base font-black text-white">Weekly Overview</h3>
            </div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold bg-emerald-400/10 px-3 py-1 rounded-full">
              <TrendingUp size={12} /> Live
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, color: "#fff", fontSize: 12 }}
                cursor={{ stroke: "#2563eb", strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area type="monotone" dataKey="attendance" stroke="#2563eb" strokeWidth={2.5} fill="url(#blueGrad)" dot={false} activeDot={{ r: 5, fill: "#2563eb" }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Lectures */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
        >
          <div className="mb-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">Recent Activity</p>
            <h3 className="text-base font-black text-white">Latest Lectures</h3>
          </div>
          <div className="space-y-3">
            {recentLectures.length === 0 && (
              <p className="text-slate-600 text-xs text-center py-6">No lectures yet</p>
            )}
            {recentLectures.map((l) => {
              const pct = l.total_students > 0 ? Math.round((l.present_students / l.total_students) * 100) : 0;
              return (
                <div key={l.id} className="flex items-center gap-3 p-3 bg-slate-800/60 rounded-xl border border-slate-700/50">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
                    <BookOpen size={14} className="text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{l.subject}</p>
                    <p className="text-[10px] text-slate-500">{l.faculty} · {l.lecture_date}</p>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${pct >= 75 ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Quick Stats Strip */}
      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { icon: Activity, label: "Total Lectures", value: stats.total_lectures, color: "text-blue-400" },
            { icon: CheckCircle2, label: "Face-Trained", value: stats.trained_students, color: "text-emerald-400" },
            { icon: Users, label: "Not Trained", value: stats.total_students - stats.trained_students, color: "text-amber-400" },
            { icon: Clock, label: "Avg Attendance", value: `${stats.avg_attendance}%`, color: "text-violet-400" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 flex items-center gap-3">
              <Icon size={18} className={color} />
              <div>
                <p className={`text-lg font-black ${color}`}>{value}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
