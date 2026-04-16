import React, { useEffect, useState } from "react";
import API from "./Api/api";
import {
  PlusCircle,
  Loader2,
  CheckCircle,
  Calendar,
  AlertCircle,
  BookOpen,
  User,
  Layers,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

function Lecture() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    subject: "",
    faculty: "",
    course: "",
    department: "",
    batch: "",
    section: "",
  });

  const [loading, setLoading] = useState(false);
  const [todayLectures, setTodayLectures] = useState([]);
  const [uiMessage, setUiMessage] = useState(null);

  const courses = ["B.Tech", "M.Tech", "MBA"];
  const departments = ["CSE","IT","ECE", "ME", "CE"];
  const batches = ["2024", "2025", "2026","2027"];
  const sections = ["A", "B", "C","D","E"];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const isFormValid = Object.values(form).every((val) => val !== "");

  const createLecture = async () => {
    if (!isFormValid) {
      setUiMessage({ type: "error", text: "Please fill in all the details." });
      return;
    }

    setLoading(true);
    setUiMessage(null);

    try {
      const res = await API.post("/create-lecture", form);
      setUiMessage({
        type: "success",
        text: `Lecture session created: ID ${res.data.lecture_id}`,
      });
      setForm({ subject: "", faculty: "", course: "", department: "", batch: "", section: "" });
      fetchTodayLectures();
    } catch (err) {
      setUiMessage({
        type: "error",
        text: err.response?.data?.detail || "Connection error: Could not connect to server.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayLectures = async () => {
    try {
      const res = await API.get("/lectures/today");
      setTodayLectures(res.data);
    } catch {
      setUiMessage({ type: "error", text: "Failed to update today's list." });
    }
  };

  useEffect(() => {
    fetchTodayLectures();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 px-4 sm:px-6 py-10 relative overflow-hidden font-sans">
      {/* BACKGROUND EFFECTS */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary/5 blur-[100px] rounded-full" />

      <div className="max-w-4xl mx-auto space-y-10 relative z-10">
        <header className="space-y-2">
          <motion.h1 
            className="text-4xl font-bold tracking-tight text-slate-900 uppercase"
          >
            Create Session
          </motion.h1>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Manage Classes & Attendance Sessions</p>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-primary/10 rounded-lg">
              <PlusCircle className="text-primary" size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Setup New Class</h2>
          </div>

          <AnimatePresence>
            {uiMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className={`mb-6 p-4 rounded-xl border flex items-center gap-3 text-sm font-bold ${
                  uiMessage.type === "error" ? "bg-red-50 border-red-200 text-red-600" : "bg-green-50 border-green-200 text-green-600"
                }`}
              >
                {uiMessage.type === "error" ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                {uiMessage.text}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Fields with Icons */}
            <div className="space-y-4">
               <div className="relative">
                 <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                 <input name="subject" placeholder="Subject Name" value={form.subject} onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary outline-none transition-all placeholder:text-slate-300 font-bold" />
               </div>
               <div className="relative">
                 <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                 <input name="faculty" placeholder="Faculty Name" value={form.faculty} onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary outline-none transition-all placeholder:text-slate-300 font-bold" />
               </div>
            </div>

            {/* Select Fields */}
            <div className="grid grid-cols-2 gap-4">
              <select name="course" value={form.course} onChange={handleChange} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-primary text-slate-600 font-bold appearance-none">
                <option value="">Course</option>
                {courses.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select name="department" value={form.department} onChange={handleChange} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-primary text-slate-600 font-bold appearance-none">
                <option value="">Dept</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select name="batch" value={form.batch} onChange={handleChange} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-primary text-slate-600 font-bold appearance-none">
                <option value="">Batch</option>
                {batches.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <select name="section" value={form.section} onChange={handleChange} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-primary text-slate-600 font-bold appearance-none">
                <option value="">Section</option>
                {sections.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <button
            onClick={createLecture}
            disabled={loading || !isFormValid}
            className={`mt-10 w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest flex justify-center items-center gap-2 shadow-lg transition-all active:scale-95 ${
              loading || !isFormValid ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-100" : "bg-primary text-white hover:bg-primary-hover shadow-primary/20"
            }`}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <PlusCircle size={18} />}
            {loading ? "Creating..." : "Create Session"}
          </button>
        </motion.div>

        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-primary flex items-center gap-3 uppercase tracking-tight">
              <Calendar size={20} />
              Today's Sessions
            </h2>
            <div className="h-[1px] flex-1 mx-4 bg-primary-soft" />
            <span className="text-[10px] font-bold text-slate-400">{todayLectures.length} ACTIVE</span>
          </div>

          {todayLectures.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white border border-dashed border-slate-200 rounded-3xl">
              <Layers className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No active sessions found.</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {todayLectures.map((lec) => (
                <motion.div
                  key={lec.id}
                  whileHover={{ y: -5 }}
                  className="bg-white border border-slate-200 p-5 rounded-2xl flex justify-between items-center group transition-all hover:border-primary/50 hover:bg-primary-soft/30 shadow-sm"
                >
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900 group-hover:text-primary transition-colors uppercase tracking-tight">
                      {lec.subject}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold tracking-wider">
                      <span>{lec.course}</span>
                      <span className="h-1 w-1 bg-slate-200 rounded-full" />
                      <span>{lec.department}</span>
                      <span className="h-1 w-1 bg-slate-200 rounded-full" />
                      <span className="text-primary">{lec.batch}-{lec.section}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate("/attendance")}
                    className="p-3 bg-slate-100 hover:bg-primary-hover rounded-xl text-slate-400 hover:text-white transition-all group/btn"
                  >
                    <ChevronRight size={20} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Lecture;