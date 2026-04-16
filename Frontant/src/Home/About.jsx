import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Linkedin,
  Github,
  Code,
  Home,
  Cpu,
  Camera,
  Activity,
  ScanFace,
} from "lucide-react";
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";
import Tilt from "react-parallax-tilt";
import { motion, AnimatePresence } from "framer-motion";
import profileImage from "../assets/rs.jpeg";

function About() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // Preloader Logic
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const particlesInit = async (main) => {
    await loadFull(main);
  };

  // Google Drive Direct Link Transformation
  

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#f8fafc]">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 border-2 border-primary rounded-2xl shadow-lg"
        />
        <p className="mt-8 text-primary font-bold text-xs tracking-widest animate-pulse uppercase">
          Loading System...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#f8fafc] text-slate-800 font-sans overflow-x-hidden">
      
      {/* 🌌 High-Performance Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary/10" />
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 px-6 py-20 max-w-6xl mx-auto space-y-24">
        
        {/* HERO SECTION */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-6"
        >
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 uppercase">
            About <span className="text-primary">Attendance AI</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-500 text-sm md:text-base leading-relaxed font-medium">
            Next-generation <span className="text-slate-900 font-bold">Attendance Solutions</span>. 
            Automating classroom management through facial recognition and engagement analysis.
          </p>
        </motion.section>

        {/* TERMINAL OVERVIEW */}
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="rounded-3xl bg-slate-50 border border-slate-200 overflow-hidden shadow-sm"
        >
          <div className="bg-white px-6 py-3 border-b border-slate-100 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 ml-4 uppercase tracking-widest">System Status Log</span>
          </div>
          <div className="p-8 font-mono text-xs md:text-sm space-y-2 text-slate-600">
             <p className="text-primary font-bold">{`> Booting Attendance System... [OK]`}</p>
             <p className="text-primary/80 font-bold">{`> Loading Recognition Module... [SUCCESS]`}</p>
             <p className="text-green-600 font-bold">{`> Engagement Analysis Engine... ACTIVE`}</p>
             <p className="text-slate-900 font-bold animate-pulse">{`> STATUS: Ready to process data _`}</p>
          </div>
        </motion.section>

        {/* FEATURES GRID */}
        
        <section className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Camera, title: "Auto Attendance", desc: "Face-recognition roll call that eliminates proxy entries." },
            { icon: ScanFace, title: "Engagement", desc: "Real-time tracking of student focus and participation." },
            { icon: Activity, title: "Dashboard", desc: "Visual summaries of attendance and engagement stats." },
          ].map((f, i) => (
            <Tilt key={i} tiltMaxAngleX={10} tiltMaxAngleY={10} glareEnable glareOpacity={0.1}>
              <div className="h-full rounded-3xl p-8 bg-white border border-slate-200 hover:border-primary transition-all group shadow-sm">
                <f.icon className="text-primary mb-6 group-hover:scale-110 transition-transform" size={32} />
                <h3 className="text-lg font-bold mb-3 uppercase tracking-tight text-slate-900">{f.title}</h3>
                <p className="text-slate-500 text-xs leading-relaxed font-medium">{f.desc}</p>
              </div>
            </Tilt>
          ))}
        </section>

        {/* DEVELOPER CARD */}
        <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} className="w-full">
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-[2.5rem] bg-white border border-slate-200 p-10 text-center relative overflow-hidden shadow-xl"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -mr-32 -mt-32" />
            
            <div className="relative z-10">
              {/* IMAGE PORTAL */}
              <div className="mx-auto mb-8 w-32 h-32 md:w-40 md:h-40 relative group">
                <div className="absolute inset-0 rounded-full border-2 border-slate-100" />
                <div className="absolute inset-4 rounded-full overflow-hidden border-2 border-white shadow-lg">
                  <img 
                    src={profileImage}
                    alt="Raj Singh" 
                    className="w-full h-full object-cover scale-110 group-hover:scale-125 transition-transform duration-700"
                    onError={(e) => { e.target.src = "rs.jpeg"; }}
                  />
                </div>
              </div>
              <h2 className="text-3xl font-bold uppercase tracking-tight text-slate-900 mb-4">
                The <span className="text-primary">Architect</span>
              </h2>

              <p className="max-w-xl mx-auto text-slate-500 text-sm mb-10 font-bold leading-relaxed uppercase tracking-widest">
                Hi, I’m <span className="text-slate-900">Raj Singh</span>. 
                I specialize in <span className="text-primary">Computer Vision</span> and <span className="text-primary/80">Software Architecture</span>.
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <SocialLink href="https://www.linkedin.com/in/raj-singh-8b7457333/" icon={Linkedin} label="LinkedIn" />
                <SocialLink href="https://github.com/Rajsingh6389/" icon={Github} label="GitHub" />
                <SocialLink href="https://leetcode.com/u/rajsingh63/" icon={Code} label="LeetCode" />
              </div>
            </div>
          </motion.section>
        </Tilt>

        {/* HOME BUTTON */}
        <div className="flex justify-center pb-20">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/")}
            className="group relative px-10 py-4 rounded-2xl font-bold uppercase text-xs tracking-widest bg-primary text-white hover:bg-primary-hover transition-all shadow-xl shadow-primary/20"
          >
            <span className="flex items-center gap-3">
              <Home size={16} />
              Return Home
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function SocialLink({ href, icon: Icon, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-primary hover:text-white hover:border-primary transition-all text-[11px] font-bold uppercase tracking-widest shadow-sm"
    >
      <Icon size={14} />
      {label}
    </a>
  );
}

export default About;