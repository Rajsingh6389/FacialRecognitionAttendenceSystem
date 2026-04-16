import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import API from "./Api/api";
import {
  UserPlus,
  Camera,
  Cpu,
  Sparkles,
  Loader,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  ShieldCheck,
} from "lucide-react";

function AddStudent() {
  const [form, setForm] = useState({
    name: "",
    roll: "",
    course: "",
    batch: "",
    department: "",
    section: "",
  });

  const [studentId, setStudentId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uiMessage, setUiMessage] = useState(null);
  const [faceCaptured, setFaceCaptured] = useState(false);
  const [modelTrained, setModelTrained] = useState(false);

  const showMessage = (type, text) => {
    setUiMessage({ type, text });
    setTimeout(() => setUiMessage(null), 5000);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addStudent = async () => {
    const { name, roll, course, batch, department, section } = form;
    if (!name || !roll || !course || !batch || !department || !section) {
      showMessage("error", "Please fill in all the required fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/add-student", form);
      setStudentId(res.data.student_id);
      setFaceCaptured(false);
      setModelTrained(false);
      showMessage("success", "Student registered successfully.");
    } catch (err) {
      showMessage("error", err.response?.data?.detail || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const captureFace = async () => {
    if (!studentId) return;
    setProcessing(true);
    try {
      showMessage("info", "Starting camera... Please look at the camera.");
      await API.post(`/capture-face/${studentId}`);
      setFaceCaptured(true);
      showMessage("success", "Face data captured successfully.");
    } catch (err) {
      showMessage("error", "Face scanning interrupted.");
    } finally {
      setProcessing(false);
    }
  };

  const trainModel = async () => {
    if (!faceCaptured) return;
    setProcessing(true);
    try {
      showMessage("info", "Optimizing recognition model...");
      await API.post("/train-model");
      setModelTrained(true);
      showMessage("success", "Recognition model updated successfully.");
    } catch (err) {
      showMessage("error", "Optimization failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans selection:bg-primary/10">
      
      {/* BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-[2.5rem] p-6 sm:p-10 shadow-xl relative z-10"
      >
        {/* DECORATIVE TERMINAL HEADER */}
        <div className="absolute top-6 left-10 flex gap-1.5 opacity-30">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <div className="w-2 h-2 rounded-full bg-green-500" />
        </div>

        {/* HEADER */}
        <div className="text-center mb-10">
          <motion.div
            className="inline-block p-4 bg-primary/10 rounded-3xl border border-primary/20 mb-4"
          >
            <UserPlus className="text-primary" size={40} />
          </motion.div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 uppercase">
            Register Student
          </h2>
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-2">Personal Data Registration System</p>
        </div>

        {/* NOTIFICATION CENTER */}
        <div className="min-h-[60px]">
          <AnimatePresence mode="wait">
            {uiMessage && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={`p-4 rounded-2xl border flex items-center gap-3 text-sm font-bold ${
                  uiMessage.type === "error" ? "bg-red-50 border-red-200 text-red-700" : 
                  uiMessage.type === "success" ? "bg-green-50 border-green-200 text-green-700" : 
                  "bg-primary-soft border-primary-soft text-primary"
                }`}
              >
                {uiMessage.type === "error" ? <AlertTriangle size={18} className="text-red-500" /> : <CheckCircle2 size={18} className="text-green-500" />}
                {uiMessage.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* STUDENT REGISTRATION */}
        {!studentId ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 tracking-widest">Full Name</label>
                <input name="name" placeholder="John Doe" value={form.name} onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-primary outline-none transition-all font-bold placeholder:text-slate-300" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 tracking-widest">Roll Number</label>
                <input name="roll" placeholder="2024-CSE-001" value={form.roll} onChange={handleChange}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-primary outline-none transition-all font-bold placeholder:text-slate-300" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                ["course", ["B.Tech", "M.Tech"]],
                ["department", ["CSE", "IT", "ME", "CE"]],
                ["batch", ["2024", "2025", "2026", "2027"]],
                ["section", ["A", "B", "C", "D", "E"]],
              ].map(([name, options]) => (
                <div key={name} className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 tracking-widest">{name}</label>
                  <select name={name} value={form[name]} onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-primary outline-none cursor-pointer text-sm font-bold text-slate-700">
                    <option value="">Choose...</option>
                    {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              onClick={addStudent}
              className="w-full mt-6 py-4 rounded-2xl bg-primary text-white font-bold uppercase tracking-widest shadow-lg hover:bg-primary-hover transition-colors disabled:bg-slate-300 flex justify-center items-center gap-2"
            >
              {loading ? <Loader className="animate-spin" size={20} /> : <UserPlus size={20} />}
              {loading ? "Registering..." : "Submit Registration"}
            </motion.button>
          </div>
        ) : (
          /* STEP-BY-STEP BIOMETRICS */
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 py-4">
            <div className="flex justify-center flex-col items-center gap-2 border-b border-slate-100 pb-6">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Profile Registration Active</p>
              <h3 className="text-2xl font-bold text-slate-900 uppercase">STUDENT ID: {studentId}</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                disabled={processing || faceCaptured}
                onClick={captureFace}
                className={`flex flex-col items-center gap-4 p-8 rounded-3xl border transition-all ${
                  faceCaptured ? "bg-green-50 border-green-200 text-green-700" : "bg-slate-50 border-slate-200 text-slate-400 hover:border-primary"
                }`}
              >
                <div className={`p-3 rounded-full ${faceCaptured ? 'bg-green-100' : 'bg-slate-100'}`}>
                  {faceCaptured ? <CheckCircle2 size={32} /> : <Camera size={32} />}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-center">Scan Face</span>
              </button>

              <button
                disabled={!faceCaptured || processing || modelTrained}
                onClick={trainModel}
                className={`flex flex-col items-center gap-4 p-8 rounded-3xl border transition-all ${
                  modelTrained ? "bg-primary-soft/50 border-primary-soft text-primary" : 
                  !faceCaptured ? "opacity-30 cursor-not-allowed border-slate-100" : "bg-slate-50 border-slate-200 text-slate-400 hover:border-primary-hover"
                }`}
              >
                <div className={`p-3 rounded-full ${modelTrained ? 'bg-primary-soft' : 'bg-slate-100'}`}>
                  {modelTrained ? <CheckCircle2 size={32} /> : <Cpu size={32} />}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-center">Finalize Model</span>
              </button>
            </div>

            {modelTrained && (
               <motion.button
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                onClick={() => { setStudentId(null); setForm({name:"", roll:"", course:"", department:"", batch:"", section:""}); }}
                className="w-full py-4 text-xs font-bold uppercase tracking-widest text-primary bg-primary-soft border border-primary-soft rounded-2xl hover:bg-primary-soft/80 transition-all shadow-sm"
               >
                 + Register Another Student
               </motion.button>
            )}
          </motion.div>
        )}

        {/* PROCESSING OVERLAY */}
        <AnimatePresence>
          {processing && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center rounded-[2.5rem]"
            >
              <div className="relative">
                 <Loader className="text-primary animate-spin" size={60} />
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-widest text-primary animate-pulse">Processing Data...</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 text-center">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Secure Attendance System</p>
        </div>
      </motion.div>
    </div>
  );
}

export default AddStudent;