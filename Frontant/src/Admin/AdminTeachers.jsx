import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, BookOpen, Building2, Calendar } from "lucide-react";
import API from "../Api/api";

function getInitials(name) {
  return name?.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

const COLORS = [
  "from-blue-600 to-blue-400",
  "from-violet-600 to-violet-400",
  "from-emerald-600 to-emerald-400",
  "from-amber-600 to-amber-400",
  "from-rose-600 to-rose-400",
  "from-cyan-600 to-cyan-400",
];

const AdminTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/teachers")
      .then(r => setTeachers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-6 min-h-screen">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400 mb-1">Admin</p>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <GraduationCap size={22} /> Teachers
        </h1>
        <p className="text-slate-400 text-sm mt-1">Faculty derived from lecture records.</p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { icon: GraduationCap, label: "Total Faculty", value: teachers.length, color: "text-violet-400" },
          { icon: BookOpen,      label: "Total Lectures", value: teachers.reduce((a, t) => a + (t.total_lectures || 0), 0), color: "text-blue-400" },
          { icon: Building2,     label: "Departments",    value: [...new Set(teachers.flatMap(t => t.departments))].length || "—", color: "text-emerald-400" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 flex items-center gap-3">
            <Icon size={18} className={color} />
            <div>
              <p className={`text-xl font-black ${color}`}>{loading ? "—" : value}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Teacher Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-40 animate-pulse" />
          ))}
        </div>
      ) : teachers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <GraduationCap size={32} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No teacher records found. Create a lecture to add faculty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {teachers.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-600 transition-colors group"
            >
              {/* Avatar */}
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${COLORS[i % COLORS.length]} flex items-center justify-center text-white text-sm font-black mb-4 shadow-lg`}>
                {getInitials(t.name)}
              </div>

              <h3 className="text-base font-black text-white group-hover:text-blue-400 transition-colors mb-1 truncate">{t.name}</h3>
              <p className="text-[11px] text-slate-500 uppercase tracking-widest font-semibold mb-4">Faculty Member</p>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: BookOpen, label: "Lectures", value: t.total_lectures },
                  { icon: Building2, label: "Depts", value: t.departments },
                  { icon: GraduationCap, label: "Subjects", value: t.subjects },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-slate-800/60 rounded-xl p-2.5 text-center border border-slate-700/50">
                    <p className="text-base font-black text-white">{value}</p>
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {t.last_lecture && (
                <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
                  <Calendar size={11} />
                  <span>Last lecture: {t.last_lecture}</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminTeachers;
