import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  UserCheck,
  UserPlus,
  ScanFace,
  Info,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "./ThemeContext";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const API_URL =
  "https://snndcpee7a.execute-api.ap-south-1.amazonaws.com/prod/analyze";

const Home = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();

  /* TYPEWRITER */
  const fullText = "ATTENDANCE SYSTEM READY";
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayText(fullText.slice(0, i));
      i = (i + 1) % (fullText.length + 1);
    }, 120);
    return () => clearInterval(interval);
  }, []);

  /* STATES */
  const [image, setImage] = useState(null);
  const [focused, setFocused] = useState(null);
  const [distracted, setDistracted] = useState(null);
  const [faces, setFaces] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [uiMessage, setUiMessage] = useState(null);

  const imageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!uiMessage) return;
    const t = setTimeout(() => setUiMessage(null), 3000);
    return () => clearTimeout(t);
  }, [uiMessage]);

  const convertToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
    });

  const analyzeImage = async () => {
    if (!image) {
      setUiMessage({ type: "info", text: "Upload classroom image first" });
      return;
    }

    setAnalyzing(true);
    setFocused(null);
    setDistracted(null);
    setFaces([]);

    try {
      const base64 = await convertToBase64(image);
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });
      const data = await res.json();

      setFocused(data.focused);
      setDistracted(data.distracted);
      setFaces(data.faces || []);
    } catch {
      setUiMessage({
        type: "error",
        text: "Analysis failed. Please try again.",
      });
    }

    setAnalyzing(false);
  };

  /* DRAW FACE BOXES */
  useEffect(() => {
    if (!imageRef.current || !canvasRef.current) return;

    const img = imageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const draw = () => {
      const w = img.clientWidth;
      const h = img.clientHeight;
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);

      faces.forEach((face, i) => {
        const x = face.left * w;
        const y = face.top * h;
        const bw = face.width * w;
        const bh = face.height * h;

        const color =
          face.emotion === "HAPPY" || face.emotion === "CALM"
            ? "#22c55e"
            : "#ef4444";

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, bw, bh);

        ctx.fillStyle = color;
        ctx.font = "12px monospace";
        ctx.fillText(
          `${i + 1}: ${face.emotion}`,
          x + 4,
          y - 6 < 12 ? y + 14 : y - 6
        );
      });
    };

    if (img.complete) draw();
    else img.onload = draw;

    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [faces]);

  const engagementScore =
    focused !== null && focused + distracted > 0
      ? Math.round((focused / (focused + distracted)) * 100)
      : null;

  const engagementStatus =
    engagementScore >= 75
      ? "Highly Engaged"
      : engagementScore >= 45
      ? "Moderately Engaged"
      : "Needs Attention";

  const pieData =
    focused !== null && {
      labels: ["Focused", "Distracted"],
      datasets: [
        {
          data: [focused, distracted],
          backgroundColor: ["#22c55e", "#ef4444"],
        },
      ],
    };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans relative overflow-hidden px-4 md:px-10 py-10">

      {/* Background Glow */}
      <div className="absolute w-[600px] h-[600px] bg-primary/5 blur-[200px] rounded-full -top-40 -left-40" />
      <div className="absolute w-[500px] h-[500px] bg-primary/5 blur-[180px] rounded-full -bottom-40 -right-40" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-10">

        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            {displayText}
            <span className="animate-pulse text-primary">|</span>
          </h1>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {[
            { text: "Add Lecture", icon: <UserCheck size={16} />, path: "/lecture" },
            { text: "Dashboard", icon: <Activity size={16} />, path: "/dashboard" },
            { text: "Add Student", icon: <UserPlus size={16} />, path: "/add-student" },
            { text: "About System", icon: <Info size={16} />, path: "/about" },
          ].map((btn, i) => (
            <motion.button
              key={i}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(btn.path)}
              className="px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-sm hover:border-primary hover:text-primary transition-all flex items-center gap-2 font-bold uppercase text-xs"
            >
              {btn.icon} {btn.text}
            </motion.button>
          ))}
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden mt-8">
          <h3 className="flex items-center gap-2 text-slate-900 text-xl font-bold mb-6">
            <ScanFace size={24} className="text-primary" /> Engagement Analysis
          </h3>

          <div className="flex flex-wrap gap-4 items-center mb-6">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary-soft file:text-primary hover:file:bg-primary-soft/80"
            />

            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={analyzeImage}
              disabled={analyzing}
              className="px-6 py-3 rounded-xl bg-primary text-white font-bold shadow-lg hover:bg-primary-hover disabled:bg-slate-300 transition-colors"
            >
              {analyzing ? "Analyzing..." : "Analyze Image"}
            </motion.button>
          </div>

          <AnimatePresence>
            {uiMessage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-bold"
              >
                {uiMessage.text}
              </motion.div>
            )}
          </AnimatePresence>

          {focused !== null && (
            <div className="grid lg:grid-cols-2 gap-10">

              <div className="space-y-6">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Focused</p>
                    <p className="text-2xl font-bold text-green-600">{focused}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Distracted</p>
                    <p className="text-2xl font-bold text-red-600">{distracted}</p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-primary text-white shadow-lg">
                  <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Engagement Score</p>
                  <h2 className="text-5xl font-black mt-1">{engagementScore}%</h2>
                  <p className="text-xs font-bold opacity-80 mt-2 uppercase">
                    Status: {engagementStatus}
                  </p>
                </div>

                <div className="max-w-xs">
                  <Pie data={pieData} />
                </div>
              </div>

              <div className="relative">
                <img
                  ref={imageRef}
                  src={URL.createObjectURL(image)}
                  alt="classroom"
                  className="rounded-2xl border border-slate-200 shadow-md"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 w-full h-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* NOTICE */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-800 text-xs shadow-sm">
          <div className="flex gap-3 items-start">
            <AlertTriangle size={20} className="text-amber-500 shrink-0" />
            <p className="leading-relaxed">
              <span className="font-bold uppercase tracking-tight">System Notice:</span> This system uses secure local cameras for face recognition. The web dashboard provides attendance monitoring and analysis tools. 
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;