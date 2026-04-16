import React, { useEffect, useState, useCallback } from "react";
import {
  Activity, RefreshCw, Download, Camera, Search,
  Users, UserCheck, UserX, Percent, ShieldCheck, Zap,
  Fingerprint, Database, Terminal, BarChart3,
  Filter, SlidersHorizontal, Trash2, Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import API from "./Api/api";

const Dashboard = () => {
  /* ================= STATES ================= */
  const [lectureId, setLectureId] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [untrainedStudents, setUntrainedStudents] = useState([]);
  const [todayLectures, setTodayLectures] = useState([]);
  const [allLectures, setAllLectures] = useState([]);
  const [processing, setProcessing] = useState(null);
  const [faceCaptured, setFaceCaptured] = useState(false);
  // Advanced Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");

  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [retraining, setRetraining] = useState(false);
  const [systemLogs, setSystemLogs] = useState(["[System] Dashboard Initialized...", "[System] Ready for input."]);

  /* ================= API HANDLERS ================= */
  const addLog = (text) => setSystemLogs(prev => [`[${new Date().toLocaleTimeString()}] ${text}`, ...prev].slice(0, 8));

  const fetchInitialData = useCallback(async () => {
    try {
      const [todayRes, allRes, untrainedRes] = await Promise.all([
        API.get("/lectures/today"),
        API.get("/lectures/all"),
        API.get("/students/untrained")
      ]);
      setTodayLectures(todayRes.data);
      setAllLectures(allRes.data);
      setUntrainedStudents(untrainedRes.data);
      addLog("Database Synchronized.");
    } catch (err) { addLog("Connection Error: Sync Failed."); }
  }, []);

  useEffect(() => { fetchInitialData(); }, [fetchInitialData]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };
  const captureFace = async (id) => {
    if (!id) return;

    try {
      setProcessing(id);
      showMessage("info", "Starting camera... Please look at the camera.");

      await API.post(`/capture-face/${id}`);

      setFaceCaptured(true);
      showMessage("success", "Face data captured successfully.");

      // refresh untrained list after training
      fetchInitialData();

    } catch (err) {
      showMessage("error", "Scanning interrupted.");
    } finally {
      setProcessing(null);
    }
  };

  const fetchAttendance = useCallback(async () => {
    if (!lectureId) return;
    try {
      setLoading(true);
      const res = await API.get(`/dashboard/${lectureId}`);
      setAttendance(res.data);
      addLog(`Connected to Session ${lectureId}.`);
    } catch (err) { addLog("Connection Interrupted."); }
    finally { setLoading(false); }
  }, [lectureId]);

  /* ================= GLOBAL ACTIONS ================= */
  const runGlobalRetrain = async () => {
    try {
      setRetraining(true);
      addLog("Starting Database Optimization...");
      await API.post("/train-model");
      addLog("Recognition Model Optimized.");
      fetchInitialData();
    } catch (err) { addLog("Synthesis Failed: Check Dataset."); }
    finally { setRetraining(false); }
  };

  const exportCSV = () => {
    if (!filteredAttendance.length || !lectureId) return;
  
    const today = new Date();
    const formattedDate = today.toISOString().split("T")[0]; // YYYY-MM-DD
  
    const selectedLecture =
      allLectures.find(l => l.id == lectureId) ||
      todayLectures.find(l => l.id == lectureId);
  
    const department =
      deptFilter !== "All"
        ? deptFilter
        : selectedLecture?.department || "All";
  
    const section =
      sectionFilter !== "All"
        ? sectionFilter
        : selectedLecture?.section || "All";
  
    const fileName = `Attendance_${department}_${section}_${formattedDate}_Lecture${lectureId}.csv`;
  
    const rows = [
      ["ID", "Name", "Roll", "Department", "Batch", "Section", "Status", "Timestamp"],
      ...filteredAttendance.map(s => [
        s.id,
        s.name,
        s.roll,
        s.department,
        s.batch,
        s.section,
        s.status,
        s.time
      ])
    ];
  
    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map(e => e.join(",")).join("\n");
  
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = fileName;
    link.click();
  
    addLog(`CSV Exported: ${fileName}`);
  };

  /* ================= FILTER LOGIC ================= */
  useEffect(() => {
    let data = [...attendance];
    if (search) data = data.filter(s => s.name?.toLowerCase().includes(search.toLowerCase()) || s.roll?.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== "All") data = data.filter(s => s.status === statusFilter);
    if (deptFilter !== "All") data = data.filter(s => s.department === deptFilter);
    if (batchFilter !== "All") data = data.filter(s => s.batch === batchFilter);
    setFilteredAttendance(data);
  }, [attendance, search, statusFilter, deptFilter, batchFilter]);

  const total = attendance.length;
  const present = attendance.filter(s => s.status === "Present").length;
  const percentage = total ? ((present / total) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 p-4 md:p-6 font-sans selection:bg-primary/10">
      <div className="max-w-[1800px] mx-auto space-y-6">

        {/* HEADER & GLOBAL BUTTONS */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch">
          <div className="flex-1 bg-white border border-slate-200 p-5 rounded-3xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/20">
                <Users className="text-primary" size={24} />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Dashboard</h1>
            </div>

            <div className="flex gap-2">
              <button
                onClick={runGlobalRetrain}
                disabled={retraining}
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 text-primary rounded-xl text-[10px] font-bold uppercase hover:bg-primary hover:text-white transition-all disabled:opacity-50"
              >
                <RefreshCw size={14} className={retraining ? "animate-spin" : ""} /> {retraining ? "Processing..." : "Sync Database"}
              </button>
              <button
                onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-[10px] font-bold uppercase hover:bg-slate-200 transition-all"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-3xl grid grid-cols-1 md:grid-cols-5 gap-4 shadow-sm">
          <div className="md:col-span-1">
            <label className="text-[9px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Selected Session</label>
            <select
              value={lectureId}
              onChange={(e) => setLectureId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-[11px] font-bold text-slate-900 outline-none focus:border-primary transition-all"
            >
              <option value="">Choose Session</option>
              <optgroup label="Recent Sessions">{todayLectures.map(l => <option key={l.id} value={l.id}>{`${l.subject} (ID: ${l.id})`}</option>)}</optgroup>
              <optgroup label="Archives">{allLectures.map(l => <option key={l.id} value={l.id}>{l.subject} ({l.lecture_date})</option>)}</optgroup>
            </select>
          </div>

          <div>
            <label className="text-[9px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Attendance Filter</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-[11px] font-bold outline-none">
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <div>
            <label className="text-[9px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Department</label>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-[11px] font-bold outline-none">
              <option value="All">All Departments</option>
              {Array.from(new Set(attendance.map(s => s.department))).filter(Boolean).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <label className="text-[9px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Search Student</label>
            <Search className="absolute left-3 bottom-3 text-slate-400" size={14} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Name or Roll..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-[11px] outline-none focus:border-primary transition-all font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* MAIN TABLE AREA */}
          <div className="xl:col-span-9 bg-white border border-slate-200 rounded-[2rem] overflow-hidden flex flex-col min-h-[600px] shadow-sm">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest flex items-center gap-2">
                <Database size={14} /> {filteredAttendance.length} Students Listed
              </span>
              <div className="flex gap-2">
                <button onClick={fetchAttendance} className="p-2 hover:bg-primary/10 rounded-lg text-primary transition-all border border-primary/20"><RefreshCw size={14} /></button>
                <button onClick={() => { setSearch(""); setStatusFilter("All"); setDeptFilter("All"); }} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-all border border-slate-100"><Trash2 size={14} /></button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 max-h-[700px]">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200 z-10">
                  <tr>
                    <th className="px-6 py-4">Student Info</th>
                    <th className="px-6 py-4">Department</th>
                    <th className="px-6 py-4">Batch / Section</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Last Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredAttendance.map((s) => (
                    <tr key={s.id} className="hover:bg-blue-50/50 group transition-colors cursor-pointer" onClick={() => setStudentData(s)}>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 uppercase group-hover:text-primary transition-colors">{s.name}</p>
                        <p className="text-[9px] text-slate-400 font-mono">Roll: {s.roll}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold uppercase">{s.department || "N/A"}</td>
                      <td className="px-6 py-4">
                        <p className="text-slate-900 font-bold">{s.batch}</p>
                        <p className="text-[9px] text-slate-400 uppercase">Section {s.section}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-bold uppercase border ${s.status === "Present" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"
                          }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.status === "Present" ? "bg-green-500" : "bg-red-500"}`} />
                          {s.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-slate-400">{s.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SIDEBAR: SYSTEM HEALTH & LOGS */}
          <div className="xl:col-span-3 space-y-6">
            {/* STAT CARD */}
            <div className="bg-white border border-slate-200 p-6 rounded-[2rem] shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Attendance Rate</p>
              <h2 className="text-4xl font-bold text-slate-900">{percentage}%</h2>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} className="h-full bg-primary" />
              </div>
            </div>

            {/* UNTRAINED QUEUE */}
            <div className="bg-white border border-slate-200 p-5 rounded-[2rem] flex flex-col h-[450px] shadow-sm">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center justify-between">
                <span>Registration Queue</span>
                <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded-md text-[10px]">{untrainedStudents.length} Students</span>
              </h3>
              <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {untrainedStudents.map(s => (
                  <div key={s.id} onClick={() => setStudentData(s)} className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-blue-300 transition-all cursor-pointer">
                    <p className="text-[10px] font-bold text-slate-900 uppercase">{s.name}</p>
                    <p className="text-[8px] text-slate-500 uppercase">Roll: {s.roll} | Dept: {s.department}</p>
                    <button
                      className="mt-2 w-full text-white text-[10px] font-bold py-1.5 rounded-lg bg-primary hover:bg-primary-hover transition-colors disabled:bg-slate-300"
                      disabled={processing !== null}
                      onClick={(e) => {
                        e.stopPropagation();
                        captureFace(s.id);
                      }}
                    >
                      {processing === s.id ? "Scanning..." : "Start Face Scan"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* LIVE FEED LOG */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-[2rem] h-[250px] font-mono overflow-hidden shadow-inner">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center gap-2"><Terminal size={14} /> System Activity</h3>
              <div className="space-y-1 overflow-y-auto h-full text-[9px]">
                {systemLogs.map((log, i) => (
                  <p key={i} className={i === 0 ? "text-blue-400" : "text-slate-500"}>{log}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;