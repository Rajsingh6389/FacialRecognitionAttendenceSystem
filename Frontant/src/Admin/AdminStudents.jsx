import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Plus, Pencil, Trash2, X, Check,
  Users, ChevronLeft, ChevronRight, ShieldCheck, ShieldX
} from "lucide-react";
import API from "../Api/api";

const DEPT_OPTIONS = ["CS", "IT", "ECE", "ME", "CE", "EE"];
const BATCH_OPTIONS = ["2021", "2022", "2023", "2024", "2025"];
const PAGE_SIZE = 10;

function getInitials(name) {
  return name?.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

function Avatar({ name }) {
  const colors = [
    "bg-blue-600", "bg-violet-600", "bg-emerald-600",
    "bg-amber-600", "bg-rose-600", "bg-cyan-600",
  ];
  const idx = (name?.charCodeAt(0) || 0) % colors.length;
  return (
    <div className={`w-9 h-9 rounded-xl ${colors[idx]} flex items-center justify-center text-white text-xs font-black shrink-0`}>
      {getInitials(name)}
    </div>
  );
}

const EMPTY_FORM = { name: "", roll: "", course: "", batch: "", department: "", section: "" };

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [batch, setBatch] = useState("");
  const [page, setPage] = useState(1);

  const [editStudent, setEditStudent] = useState(null); // for editing
  const [deleteId, setDeleteId] = useState(null);       // for confirmation
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (dept)   params.set("dept", dept);
      if (batch)  params.set("batch", batch);
      const res = await API.get(`/admin/students?${params}`);
      setStudents(res.data);
      setPage(1);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, [search, dept, batch]);

  useEffect(() => { load(); }, [load]);

  const paginated = students.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(students.length / PAGE_SIZE);

  const openEdit = (s) => { setEditStudent(s); setForm({ name: s.name, roll: s.roll, course: s.course, batch: s.batch, department: s.department, section: s.section }); };
  const closeEdit = () => { setEditStudent(null); setForm(EMPTY_FORM); };

  const handleSave = async () => {
    if (!editStudent) return;
    try {
      setSaving(true);
      await API.put(`/admin/students/${editStudent.id}`, form);
      showToast("success", "Student updated successfully.");
      closeEdit();
      load();
    } catch { showToast("error", "Failed to update student."); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await API.delete(`/admin/students/${deleteId}`);
      showToast("success", "Student removed.");
      setDeleteId(null);
      load();
    } catch { showToast("error", "Failed to delete student."); }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-400 mb-1">Admin</p>
          <h1 className="text-2xl font-black text-white flex items-center gap-2"><Users size={22} /> Students</h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
          {students.length} students found
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or roll..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
        <select value={dept} onChange={e => setDept(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors">
          <option value="">All Departments</option>
          {DEPT_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={batch} onChange={e => setBatch(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors">
          <option value="">All Batches</option>
          {BATCH_OPTIONS.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-800/60 text-[11px] uppercase tracking-widest text-slate-500 font-bold">
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4 hidden md:table-cell">Department</th>
              <th className="px-6 py-4 hidden md:table-cell">Batch / Section</th>
              <th className="px-6 py-4 hidden md:table-cell">Roll</th>
              <th className="px-6 py-4">Face</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading && (
              Array(5).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(6).fill(0).map((__, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-4 bg-slate-800 animate-pulse rounded-lg" />
                    </td>
                  ))}
                </tr>
              ))
            )}
            {!loading && paginated.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-600 text-sm">No students found</td></tr>
            )}
            {!loading && paginated.map((s) => (
              <motion.tr
                key={s.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hover:bg-slate-800/40 transition-colors group"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} />
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{s.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{s.course}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell text-sm text-slate-300 font-semibold">{s.department}</td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <p className="text-sm text-white font-bold">{s.batch}</p>
                  <p className="text-[10px] text-slate-500">Section {s.section}</p>
                </td>
                <td className="px-6 py-4 hidden md:table-cell text-sm font-mono text-slate-400">{s.roll}</td>
                <td className="px-6 py-4">
                  {s.face_trained ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck size={10} /> Trained
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">
                      <ShieldX size={10} /> Pending
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 justify-end">
                    <button onClick={() => openEdit(s)} className="p-2 rounded-lg hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 transition-all border border-transparent hover:border-blue-500/20">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteId(s.id)} className="p-2 rounded-lg hover:bg-red-600/20 text-slate-400 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800">
            <p className="text-[11px] text-slate-500">Page {page} of {totalPages}</p>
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

      {/* Edit Modal */}
      <AnimatePresence>
        {editStudent && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black text-white">Edit Student</h3>
                <button onClick={closeEdit} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Full Name", key: "name" },
                  { label: "Roll Number", key: "roll" },
                  { label: "Course", key: "course" },
                  { label: "Department", key: "department" },
                  { label: "Batch", key: "batch" },
                  { label: "Section", key: "section" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">{label}</label>
                    <input
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={closeEdit} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-bold hover:bg-slate-700 transition-colors">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check size={14} />}
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-slate-900 border border-red-800/50 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-600/20 flex items-center justify-center mx-auto mb-4">
                <Trash2 size={22} className="text-red-400" />
              </div>
              <h3 className="text-lg font-black text-white text-center mb-2">Delete Student?</h3>
              <p className="text-sm text-slate-400 text-center mb-6">This will permanently remove the student and their face data. This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-bold hover:bg-slate-700 transition-colors">Cancel</button>
                <button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl text-sm font-bold shadow-xl border ${
              toast.type === "success" ? "bg-emerald-600 border-emerald-500 text-white" : "bg-red-600 border-red-500 text-white"
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminStudents;
