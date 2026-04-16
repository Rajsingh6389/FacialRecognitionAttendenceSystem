import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Search, Users, UserCheck, ChevronLeft, ChevronRight } from "lucide-react";
import API from "../Api/api";

const PAGE_SIZE = 12;

const AdminLectures = () => {
  const [lectures, setLectures]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [page, setPage]             = useState(1);

  useEffect(() => {
    API.get("/admin/lectures")
      .then(r => setLectures(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = lectures.filter(l =>
    !search ||
    l.subject?.toLowerCase().includes(search.toLowerCase()) ||
    l.faculty?.toLowerCase().includes(search.toLowerCase())
  );

  const paginated   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE);

  const pctColor = (pct) => {
    if (pct >= 75) return "bg-emerald-500/20 text-emerald-400 border-emerald-500/20";
    if (pct >= 50) return "bg-amber-500/20  text-amber-400  border-amber-500/20";
    return "bg-red-500/20 text-red-400 border-red-500/20";
  };

  return (
    <div className="p-6 md:p-8 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400 mb-1">Admin</p>
          <h1 className="text-2xl font-black text-white flex items-center gap-2"><BookOpen size={22} /> Lectures</h1>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search subject or faculty..."
            className="bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-800/60 text-[11px] uppercase tracking-widest text-slate-500 font-bold">
              <th className="px-6 py-4">Subject</th>
              <th className="px-6 py-4 hidden md:table-cell">Faculty</th>
              <th className="px-6 py-4 hidden lg:table-cell">Dept / Batch</th>
              <th className="px-6 py-4 hidden md:table-cell">Date</th>
              <th className="px-6 py-4">Attendance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading && (
              Array(6).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(5).fill(0).map((__, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-4 bg-slate-800 animate-pulse rounded-lg" />
                    </td>
                  ))}
                </tr>
              ))
            )}
            {!loading && paginated.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-600 text-sm">No lectures found</td></tr>
            )}
            {!loading && paginated.map((l, i) => {
              const pct = l.total_students > 0
                ? Math.round((l.present_students / l.total_students) * 100)
                : 0;
              return (
                <motion.tr
                  key={l.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-slate-800/40 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
                        <BookOpen size={14} className="text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{l.subject}</p>
                        <p className="text-[10px] text-slate-500 font-mono">ID #{l.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-sm text-slate-300 font-semibold">{l.faculty}</td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <p className="text-sm text-white font-bold">{l.department}</p>
                    <p className="text-[10px] text-slate-500">Batch {l.batch} · Sec {l.section}</p>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-sm font-mono text-slate-400">{l.lecture_date}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 hidden sm:block max-w-[80px]">
                        <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${pctColor(pct)}`}>
                        {l.present_students}/{l.total_students}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800">
            <p className="text-[11px] text-slate-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 transition-all">
                <ChevronLeft size={14} />
              </button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 transition-all">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLectures;
