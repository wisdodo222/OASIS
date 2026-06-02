import React, { useEffect, useState, useRef, FormEvent } from "react";
import { 
  Calendar, 
  Info, 
  Sparkles, 
  Clock, 
  Compass, 
  Activity, 
  Users, 
  Copy, 
  Plus, 
  Trash2, 
  Moon, 
  Star, 
  Award, 
  ShieldCheck, 
  Download, 
  Check, 
  UserPlus, 
  RefreshCw,
  Gift,
  Flame,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { calculateAgeTelemetry } from "./utils/chronology";
import { AgeResults, ComparisonProfile } from "./types";

// Prefilled popular/historical comparison profiles
const HISTORICAL_PROFILES: ComparisonProfile[] = [
  { id: "einstein", name: "Albert Einstein", dob: "1879-03-14" },
  { id: "jobs", name: "Steve Jobs", dob: "1955-02-24" },
  { id: "lovelace", name: "Ada Lovelace", dob: "1815-12-10" },
  { id: "mozart", name: "Wolfgang Mozart", dob: "1756-01-27" },
  { id: "curie", name: "Marie Curie", dob: "1867-11-07" }
];

export default function App() {
  // Input states
  const [dob, setDob] = useState<string>("2000-01-01");
  
  // Set target date dynamically to today's date on initialized layout
  const [targetDate, setTargetDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  // UI state managers
  const [liveTracking, setLiveTracking] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "cosmic" | "milestones" | "compare">("dashboard");
  const [results, setResults] = useState<AgeResults | null>(null);
  const [errorDob, setErrorDob] = useState<string>("");
  const [errorTarget, setErrorTarget] = useState<string>("");
  
  // Custom Comparison Profiles
  const [customProfiles, setCustomProfiles] = useState<ComparisonProfile[]>(() => {
    const saved = localStorage.getItem("oasis_comparison_profiles");
    return saved ? JSON.parse(saved) : [];
  });
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileDob, setNewProfileDob] = useState("");
  const [compareSuccessMessage, setCompareSuccessMessage] = useState("");

  // Copy success animation states
  const [copied, setCopied] = useState<boolean>(false);

  // Modal active states
  const [activeModal, setActiveModal] = useState<"features" | "privacy" | "about" | null>(null);

  // References to directly inject ultra-fast ticks to DOM (resolves re-render stutter)
  const tickSecsRef = useRef<HTMLSpanElement>(null);
  const tickMsRef = useRef<HTMLSpanElement>(null);

  // Perform core calculation
  const triggerCalculation = () => {
    setErrorDob("");
    setErrorTarget("");

    if (!dob) {
      setErrorDob("Birthdate is required.");
      return;
    }

    const birthDate = new Date(dob);
    const markerDate = new Date(targetDate);

    if (isNaN(birthDate.getTime())) {
      setErrorDob("Invalid date format.");
      return;
    }
    if (isNaN(markerDate.getTime())) {
      setErrorTarget("Invalid date format.");
      return;
    }

    // DOB cannot be greater than localized system today
    const normalizedDob = new Date(birthDate.getFullYear(), birthDate.getMonth(), birthDate.getDate());
    const normalizedTarget = new Date(markerDate.getFullYear(), markerDate.getMonth(), markerDate.getDate());
    const normalizedToday = new Date();
    normalizedToday.setHours(0, 0, 0, 0);

    if (normalizedDob > normalizedToday) {
      setErrorDob("Birthdate cannot lie in the future.");
      return;
    }

    if (normalizedDob > normalizedTarget) {
      setErrorTarget("Target calculation date must be on or after your birthdate.");
      return;
    }

    const ageResults = calculateAgeTelemetry(dob, targetDate);
    setResults(ageResults);
  };

  // Run calculation initially when dob or targetDate updates
  useEffect(() => {
    triggerCalculation();
  }, [dob, targetDate]);

  // Handle live ticking loop via requestAnimationFrame (direct DOM update for optimal performance)
  useEffect(() => {
    if (!liveTracking || !results || !dob) return;

    let animFrameId: number;
    const updateTick = () => {
      const birthTime = new Date(dob).getTime();
      const nowTime = new Date().getTime();
      const differenceMs = nowTime - birthTime;

      if (differenceMs > 0) {
        const totalSecs = Math.floor(differenceMs / 1000);
        const remMs = Math.floor((differenceMs % 1000) / 10); // Display 2-digit decimals for milliseconds

        if (tickSecsRef.current) {
          tickSecsRef.current.textContent = totalSecs.toLocaleString("en-US");
        }
        if (tickMsRef.current) {
          tickMsRef.current.textContent = remMs.toString().padStart(2, "0");
        }
      } else {
        if (tickSecsRef.current) tickSecsRef.current.textContent = "0";
        if (tickMsRef.current) tickMsRef.current.textContent = "00";
      }

      animFrameId = requestAnimationFrame(updateTick);
    };

    animFrameId = requestAnimationFrame(updateTick);
    return () => cancelAnimationFrame(animFrameId);
  }, [liveTracking, results, dob]);

  // Copy text formatting report for local clipboard
  const handleCopyReport = () => {
    if (!results) return;

    const r = results;
    const summaryText = 
`--- Oasis Premium Chronological Telemetry ---
Date of Birth: ${r.dobFormatted} (Born on a ${r.dayOfWeekBorn})
Target Chrono Marker: ${r.targetFormatted}

Primary Delta Metrics:
  - Years: ${r.years} years
  - Months: ${r.months} months
  - Days: ${r.days} days

Cosmic & Astrological Portrait:
  - Western Zodiac: ${r.astrology.western.symbol} ${r.astrology.western.name} (${r.astrology.western.element} Element)
  - Lunar Chinese Zodiac: ${r.astrology.chinese.symbol} ${r.astrology.chinese.name} (${r.astrology.chinese.element} Element)
  - Synodic Moon Phase at Birth: ${r.moonPhase.symbol} ${r.moonPhase.name}
  - Monthly Birthstone: ${r.astrology.birthstone}
  - Birth Flower: ${r.astrology.birthFlower}

Cumulative Quantum Milestones:
  - Total Months Lived: ${r.totalMonths.toLocaleString()}
  - Total Weeks Lived: ${r.totalWeeks.toLocaleString()}
  - Total Days Lived: ${r.totalDays.toLocaleString()}
  - Total Hours Elapsed: ${r.totalHours.toLocaleString()}
  - Total Minutes Elapsed: ${r.totalMinutes.toLocaleString()}
  - Total Seconds Elapsed: ${r.totalSeconds.toLocaleString()}

Target Birthday Countdown:
  - Next birthday falls on: ${r.birthdayCountdown.weekday}
  - Days remaining: ${r.birthdayCountdown.daysLeft} days
----------------------------------------------
Calculated securely offline via Oasis Premium Suite.`;

    navigator.clipboard.writeText(summaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Profile comparison math
  const getRelativeDeltaString = (compareDobStr: string) => {
    if (!dob) return "";
    const bDate = new Date(dob);
    const cDate = new Date(compareDobStr);
    const diffMs = bDate.getTime() - cDate.getTime();
    const diffDays = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24));
    
    if (diffMs === 0) {
      return "Born on the exact same day!";
    } else if (diffMs > 0) {
      return `${diffDays.toLocaleString()} days younger than you`;
    } else {
      return `${diffDays.toLocaleString()} days older than you`;
    }
  };

  // Add custom companion profile for persistence
  const handleAddCustomProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!newProfileName || !newProfileDob) return;

    const newProfile: ComparisonProfile = {
      id: "custom_" + Date.now(),
      name: newProfileName,
      dob: newProfileDob,
      isCustom: true
    };

    const updated = [...customProfiles, newProfile];
    setCustomProfiles(updated);
    localStorage.setItem("oasis_comparison_profiles", JSON.stringify(updated));
    setNewProfileName("");
    setNewProfileDob("");
    setCompareSuccessMessage("Temporal profile added successfully!");
    setTimeout(() => setCompareSuccessMessage(""), 3000);
  };

  // Delete custom profile
  const handleDeleteProfile = (id: string) => {
    const updated = customProfiles.filter(p => p.id !== id);
    setCustomProfiles(updated);
    localStorage.setItem("oasis_comparison_profiles", JSON.stringify(updated));
  };

  return (
    <div className="relative min-h-screen font-sans bg-slate-50 overflow-x-hidden text-slate-800">
      
      {/* 1. LAYERED MODERN BACKGROUND WITH GRID MATRIX & FLUENT COLOR SPHERES */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Fine Dot Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#028090_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />
        
        {/* Soft blur colorful fluid blobs */}
        <div className="absolute -top-[15%] -left-[10%] w-[500px] h-[500px] rounded-full bg-teal-400/20 blur-[100px] animate-pulse-glow" style={{ animationDuration: "12s" }} />
        <div className="absolute top-[20%] -right-[5%] w-[450px] h-[450px] rounded-full bg-indigo-400/20 blur-[90px] animate-pulse-glow" style={{ animationDuration: "16s", animationDelay: "-4s" }} />
        <div className="absolute -bottom-[20%] left-[5%] w-[400px] h-[400px] rounded-full bg-pink-400/15 blur-[85px] animate-pulse-glow" style={{ animationDuration: "14s", animationDelay: "-8s" }} />
        <div className="absolute bottom-[30%] -right-[10%] w-[380px] h-[380px] rounded-full bg-amber-400/15 blur-[80px] animate-pulse-glow" style={{ animationDuration: "18s", animationDelay: "-5s" }} />
      </div>

      {/* Decorative Floating Symbols */}
      <div className="absolute top-[18%] left-[7%] opacity-15 text-oasis-turquoise hidden xl:block" aria-hidden="true">
        <Compass size={48} className="animate-spin" style={{ animationDuration: "35s" }} />
      </div>
      <div className="absolute bottom-[28%] left-[4%] opacity-10 text-oasis-pink hidden xl:block" aria-hidden="true">
        <Moon size={56} className="animate-bounce" style={{ animationDuration: "8s" }} />
      </div>
      <div className="absolute top-[25%] right-[6%] opacity-15 text-oasis-indigo hidden xl:block" aria-hidden="true">
        <Sparkles size={44} className="animate-pulse" />
      </div>

      {/* 2. THE TOP NAVIGATION BAR (GLASSMORPHIC HEADER) */}
      <nav id="nav-header" className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-teal-500/10 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span id="nav-icon-logo" className="w-10 h-10 rounded-xl bg-gradient-to-tr from-oasis-turquoise via-oasis-indigo to-oasis-pink flex items-center justify-center text-white shadow-md shadow-teal-500/15 transition-transform hover:rotate-3">
              <Calendar size={18} />
            </span>
            <span className="font-display font-extrabold text-xl tracking-tight text-slate-800">
              Oasis <span className="text-sm font-semibold text-oasis-turquoise bg-teal-500/10 px-2 py-0.5 rounded-full ml-1">v1.0</span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button 
              onClick={() => setActiveModal("features")}
              className="px-3 py-1.5 rounded-lg text-sm text-slate-600 font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              Features
            </button>
            <button 
              onClick={() => setActiveModal("privacy")}
              className="px-3 py-1.5 rounded-lg text-sm text-slate-600 font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              Privacy Check
            </button>
            <button 
              onClick={() => setActiveModal("about")}
              className="px-3 py-1.5 rounded-lg text-sm text-slate-600 font-semibold hover:bg-slate-100 hover:text-slate-950 transition-colors bg-teal-500/10 text-oasis-turquoise-dark hover:bg-teal-500/20"
            >
              About
            </button>
          </div>
        </div>
      </nav>

      {/* 3. MAIN WORKPLACE PLATFORM VIEWPORT */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col gap-8">
        
        {/* Intro Hero Presentation Banner */}
        <section className="text-center flex flex-col gap-3">
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-slate-900 tracking-tight leading-tight">
            A New Age of <span className="text-transparent bg-clip-text bg-gradient-to-r from-oasis-turquoise via-oasis-indigo to-oasis-pink">Temporal Discovery</span>
          </h1>
          <p className="text-slate-500 max-w-xl mx-auto text-sm sm:text-md leading-relaxed font-sans font-medium">
            Oasis provides high-fidelity, timezone-safe chronological calculations, real-time live ticking clocks, cosmological astrological mapping, and historical delta matching in an elegant workspace.
          </p>
        </section>

        {/* Form selection & Dual timeline inputs widget */}
        <section className="bg-white/95 rounded-3xl p-6 sm:p-8 border border-white shadow-xl shadow-slate-200/50 relative overflow-hidden flex flex-col gap-6">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-oasis-turquoise via-oasis-indigo to-oasis-pink" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Input left : DOB */}
            <div className="flex flex-col gap-2">
              <label htmlFor="dob-input" className="text-xs font-extrabold tracking-wider text-oasis-turquoise uppercase flex items-center gap-1.5">
                <Calendar size={13} />
                Date of Birth
              </label>
              <div className="relative">
                <input 
                  type="date" 
                  id="dob-input"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-oasis-turquoise focus:bg-white focus:ring-4 focus:ring-teal-500/10 rounded-2xl p-3.5 outline-none font-sans font-semibold text-slate-800 transition-all text-sm"
                  max={new Date().toISOString().split("T")[0]}
                />
              </div>
              {errorDob && (
                <div className="text-xs font-bold text-red-600 flex items-center gap-1 py-1 px-2 bg-red-100/50 rounded-lg animate-pulse" role="alert">
                  <span>⚠️</span> {errorDob}
                </div>
              )}
            </div>

            {/* Input right : Evaluation Chronological marker target */}
            <div className="flex flex-col gap-2">
              <label htmlFor="target-input" className="text-xs font-extrabold tracking-wider text-oasis-indigo uppercase flex items-center gap-1.5">
                <Clock size={13} />
                Evaluate Chrono Delta On
              </label>
              <div className="relative">
                <input 
                  type="date" 
                  id="target-input"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-oasis-indigo focus:bg-white focus:ring-4 focus:ring-indigo-500/10 rounded-2xl p-3.5 outline-none font-sans font-semibold text-slate-800 transition-all text-sm"
                />
              </div>
              {errorTarget && (
                <div className="text-xs font-bold text-red-600 flex items-center gap-1 py-1 px-2 bg-red-100/50 rounded-lg animate-pulse" role="alert">
                  <span>⚠️</span> {errorTarget}
                </div>
              )}
            </div>

          </div>

          {/* Quick interactive parameters bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500 font-semibold">
            <label className="flex items-center gap-2 cursor-pointer group hover:text-oasis-turquoise transition-colors">
              <input 
                type="checkbox"
                checked={liveTracking}
                onChange={(e) => setLiveTracking(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-oasis-turquoise accent-oasis-turquoise cursor-pointer"
              />
              <span className="font-bold select-none">Continuous real-time timeline tracking (secs, ms)</span>
            </label>
            
            <div className="flex items-center gap-1 text-slate-400">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Full local sandbox calculation protection. Zero server logs.</span>
            </div>
          </div>
        </section>

        {/* results-area output */}
        {results && (
          <motion.section 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 18 }}
            className="flex flex-col gap-6"
          >
            
            {/* Standard Tab segment selector */}
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-1 gap-2 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setActiveTab("dashboard")}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-tight transition-all uppercase ${activeTab === "dashboard" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <Activity size={12} />
                  Principal
                </button>
                <button 
                  onClick={() => setActiveTab("cosmic")}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-tight transition-all uppercase ${activeTab === "cosmic" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <Compass size={12} />
                  Cosmic Portrait
                </button>
                <button 
                  onClick={() => setActiveTab("milestones")}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-tight transition-all uppercase ${activeTab === "milestones" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <Star size={12} />
                  Milestones
                </button>
                <button 
                  onClick={() => setActiveTab("compare")}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-tight transition-all uppercase ${activeTab === "compare" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <Users size={12} />
                  Compare
                </button>
              </div>

              {/* Action Buttons */}
              <button 
                onClick={handleCopyReport}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border shadow-sm transition-all cursor-pointer ${copied ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-white text-slate-600 border-slate-200 hover:border-oasis-turquoise hover:text-oasis-turquoise"}`}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied!" : "Export Report"}</span>
              </button>
            </div>

            {/* TAB PANELS CONTAINER */}
            <div className="min-h-[300px]">
              <AnimatePresence mode="wait">
                
                {/* 1. PRINCIPAL TELEMETRY DASHBOARD TAB */}
                {activeTab === "dashboard" && (
                  <motion.div 
                    key="tab-dashboard"
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 15 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-6"
                  >
                    {/* Primary Bento Age block */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      {/* Year card */}
                      <div className="p-6 rounded-2xl bg-gradient-to-tr from-[#e2f1f3]/90 to-white/95 border-2 border-[#bfe2e6]/30 shadow-md shadow-teal-500/5 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-500/10 transition-all flex flex-col justify-between">
                        <div className="absolute top-2 right-2 w-10 h-10 rounded-full bg-[#028090]/10 flex items-center justify-center text-oasis-turquoise transition-transform group-hover:scale-110">
                          <Plus size={16} />
                        </div>
                        <div className="text-sm font-extrabold uppercase tracking-wide text-oasis-turquoise group-hover:text-oasis-turquoise-dark transition-colors">Years</div>
                        <div className="font-display font-extrabold text-5xl md:text-6xl text-oasis-turquoise select-all leading-none my-4">
                          {results.years}
                        </div>
                        <div className="text-xs text-slate-500 font-semibold font-sans">
                          A beautiful chronological journey
                        </div>
                      </div>

                      {/* Month card */}
                      <div className="p-6 rounded-2xl bg-gradient-to-tr from-[#e8e6fb]/90 to-white/95 border-2 border-[#cbd3fc]/30 shadow-md shadow-indigo-500/5 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 transition-all flex flex-col justify-between">
                        <div className="absolute top-2 right-2 w-10 h-10 rounded-full bg-[#4a57fc]/10 flex items-center justify-center text-oasis-indigo transition-transform group-hover:scale-110">
                          <Star size={14} className="fill-oasis-indigo" />
                        </div>
                        <div className="text-sm font-extrabold uppercase tracking-wide text-oasis-indigo group-hover:text-oasis-indigo-dark transition-colors">Months</div>
                        <div className="font-display font-extrabold text-5xl md:text-6xl text-oasis-indigo select-all leading-none my-4">
                          {results.months}
                        </div>
                        <div className="text-xs text-slate-500 font-semibold font-sans">
                          Months within your year delta
                        </div>
                      </div>

                      {/* Day card */}
                      <div className="p-6 rounded-2xl bg-gradient-to-tr from-[#fdeaf2]/90 to-white/95 border-2 border-[#f9cfe2]/30 shadow-md shadow-pink-500/5 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-500/10 transition-all flex flex-col justify-between">
                        <div className="absolute top-2 right-2 w-10 h-10 rounded-full bg-[#f72585]/10 flex items-center justify-center text-oasis-pink transition-transform group-hover:scale-110">
                          <Activity size={14} />
                        </div>
                        <div className="text-sm font-extrabold uppercase tracking-wide text-oasis-pink group-hover:text-oasis-pink-dark transition-colors">Days</div>
                        <div className="font-display font-extrabold text-5xl md:text-6xl text-oasis-pink select-all leading-none my-4">
                          {results.days}
                        </div>
                        <div className="text-xs text-slate-500 font-semibold font-sans">
                          Lived days elapsed this cycle
                        </div>
                      </div>

                    </div>

                    {/* LIVE QUANTUM TICKER HERO BOARD */}
                    {liveTracking && (
                      <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-xl overflow-hidden relative flex flex-col gap-3 group">
                        <div className="absolute inset-0 bg-[radial-gradient(#4a57fc_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
                        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-tr from-oasis-indigo to-oasis-pink blur-3xl opacity-20 pointer-events-none group-hover:scale-110 transition-transform" />
                        
                        <div className="flex items-center justify-between border-b border-white/10 pb-2 z-10">
                          <span className="text-xs font-mono font-bold tracking-widest text-[#f52b8e] flex items-center gap-1.5 uppercase">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping inline-block" />
                            Live Quantum Counter
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">Time elapsed relative to current clock ticks</span>
                        </div>

                        <div className="flex flex-col gap-1 py-1 z-10">
                          <div className="font-mono font-bold text-3xl sm:text-4xl text-slate-100 flex items-baseline tracking-tight break-all">
                            <span ref={tickSecsRef} className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-indigo-300 to-pink-400">0</span>
                            <span className="text-pink-400 font-light text-2xl mx-1 shrink-0">.</span>
                            <span ref={tickMsRef} className="text-pink-400 font-medium text-2xl shrink-0">00</span>
                            <span className="text-slate-400 text-xs sm:text-md ml-2 shrink-0 font-sans tracking-normal font-medium">seconds old</span>
                          </div>
                        </div>
                        <p className="text-[11px] font-sans text-slate-400 font-medium leading-relaxed leading-3">
                          You were born on a <strong className="text-slate-200">{results.dayOfWeekBorn}</strong>. Your lifespan includes a total of <strong className="text-slate-200">{results.leapYearsLived} Leap Years</strong> lived!
                        </p>
                      </div>
                    )}

                    {/* Next Birthday countdown panel */}
                    <div className="grid grid-cols-1 md:grid-cols-3 bg-white/95 border border-slate-200 shadow-md rounded-2xl overflow-hidden">
                      
                      {/* Days Left badge */}
                      <div className="p-6 md:p-8 bg-gradient-to-tr from-oasis-amber via-[#fb8500] to-rose-500 text-white flex flex-col justify-center items-center text-center gap-1">
                        <div className="font-display font-extrabold text-5xl sm:text-6xl drop-shadow-sm select-all">
                          {results.birthdayCountdown.daysLeft}
                        </div>
                        <div className="text-xs font-extrabold uppercase tracking-widest text-amber-150">Days Left</div>
                        <span className="text-[10px] opacity-80 font-medium">until next birthday</span>
                      </div>

                      {/* Information panel */}
                      <div className="p-6 md:p-8 md:col-span-2 flex flex-col justify-between gap-4">
                        <div className="flex flex-col gap-2">
                          <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                            <Gift className="text-oasis-pink animate-bounce" size={16} />
                            Upcoming Celebration Telemetry
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed font-sans font-medium">
                            {results.birthdayCountdown.isToday ? (
                              <strong className="text-emerald-600 block text-sm">🌟 Happy Birthday! The sun has completed another beautiful cycle on this exact date!</strong>
                            ) : (
                              <span>Your upcoming birthday falls on a <strong className="text-slate-800 underline decoration-oasis-pink decoration-2">{results.birthdayCountdown.weekday}</strong>.</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 font-semibold italic bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-start gap-1.5">
                            <Info size={14} className="text-oasis-turquoise shrink-0 mt-0.5" />
                            <span>{results.birthdayCountdown.weekdayFunFact}</span>
                          </p>
                        </div>

                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center justify-between">
                          <span>Timeline Anchor Date:</span>
                          <span className="font-mono">{results.birthdayCountdown.nextBirthdayDate.toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                      </div>

                    </div>

                    {/* Grid of cumulative elapsed telemetry metrics */}
                    <div className="flex flex-col gap-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Activity size={12} className="text-oasis-turquoise" />
                        Comprehensive Elapsed Milestone Milestones
                      </h3>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        
                        <div className="p-4 bg-white/95 border border-slate-200/80 shadow-sm rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-colors">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">In Months</span>
                          <span className="font-mono font-bold text-lg text-slate-800 select-all">{results.totalMonths.toLocaleString("en-US")}</span>
                        </div>

                        <div className="p-4 bg-white/95 border border-slate-200/80 shadow-sm rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-colors">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">In Weeks</span>
                          <span className="font-mono font-bold text-lg text-slate-800 select-all">{results.totalWeeks.toLocaleString("en-US")}w</span>
                        </div>

                        <div className="p-4 bg-white/95 border border-slate-200/80 shadow-sm rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-colors">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">In Days</span>
                          <span className="font-mono font-bold text-lg text-slate-800 select-all">{results.totalDays.toLocaleString("en-US")}d</span>
                        </div>

                        <div className="p-4 bg-white/95 border border-slate-200/80 shadow-sm rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-colors">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">In Hours</span>
                          <span className="font-mono font-bold text-lg text-slate-800 select-all">{results.totalHours.toLocaleString("en-US")}h</span>
                        </div>

                        <div className="p-4 bg-white/95 border border-slate-200/80 shadow-sm rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-colors col-span-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">In Minutes</span>
                          <span className="font-mono font-bold text-lg text-slate-800 select-all">{results.totalMinutes.toLocaleString("en-US")} min</span>
                        </div>

                        <div className="p-4 bg-white/95 border border-slate-200/80 shadow-sm rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-colors col-span-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">In Seconds</span>
                          <span className="font-mono font-bold text-lg text-slate-800 select-all">{results.totalSeconds.toLocaleString("en-US")} sec</span>
                        </div>

                      </div>
                    </div>

                  </motion.div>
                )}

                {/* 2. COSMIC PORTRAIT TAB (ASTROLOGICAL & LUNAR SCIENCE) */}
                {activeTab === "cosmic" && (
                  <motion.div 
                    key="tab-cosmic"
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 15 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-6"
                  >
                    
                    {/* Intro line of Cosmic Wisdom */}
                    <div className="bg-slate-900 rounded-2xl p-6 text-slate-200 relative overflow-hidden flex flex-col gap-2 shadow-lg">
                      <div className="absolute inset-0 bg-[#028090]/15 blur-[60px] pointer-events-none" />
                      <div className="text-[10px] text-teal-400 font-mono tracking-widest font-extrabold uppercase flex items-center gap-1">
                        <Sparkles size={11} />
                        Cosmic Telemetry Profile
                      </div>
                      <h4 className="font-display font-extrabold text-xl text-white">Your Celestial Birth Profile</h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-sans font-medium">
                        The planets, moon phases, and earthly elements coordinate to design an elegant roadmap of your innate core capabilities.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Western Zodiac Constellation */}
                      <div className="p-6 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col justify-between gap-4">
                        <div className="flex items-start justify-between">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Western Astrological Sign</span>
                            <h5 className="font-display font-extrabold text-2xl text-slate-800 flex items-center gap-2">
                              <span className="text-[#fb8500]">{results.astrology.western.symbol}</span>
                              {results.astrology.western.name}
                            </h5>
                          </div>
                          <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-full bg-orange-50 text-[#fb8500] border border-orange-200">
                            {results.astrology.western.element} Element
                          </span>
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-widest">Innate Personality Archetype:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {results.astrology.western.traits.map((trait, i) => (
                              <span key={i} className="bg-slate-50 text-slate-600 font-bold text-xs px-2.5 py-1 rounded-lg border border-slate-100">
                                {trait}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Chinese Zodiac Element & Animal */}
                      <div className="p-6 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col justify-between gap-4">
                        <div className="flex items-start justify-between">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Lunar Chinese Zodiac</span>
                            <h5 className="font-display font-extrabold text-2xl text-slate-800 flex items-center gap-2">
                              <span className="text-oasis-pink">{results.astrology.chinese.symbol}</span>
                              {results.astrology.chinese.animal}
                            </h5>
                          </div>
                          <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-full bg-pink-50 text-oasis-pink border border-pink-200">
                            {results.astrology.chinese.element} Element
                          </span>
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-widest">Innate Traits & Compatibility:</div>
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {results.astrology.chinese.traits.map((trait, i) => (
                              <span key={i} className="bg-pink-50/20 text-oasis-pink-dark font-bold text-xs px-2.5 py-1 rounded-lg border border-pink-100/50">
                                {trait}
                              </span>
                            ))}
                          </div>
                          <p className="text-[10px] text-slate-500 font-semibold leading-relaxed leading-3">
                            <strong className="text-slate-700">Prime Compatibility Pairs:</strong> {results.astrology.chinese.compatibility}
                          </p>
                        </div>
                      </div>

                      {/* Birthstone & Birth Flower Card */}
                      <div className="p-6 bg-white border border-slate-200 shadow-sm rounded-2xl md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Birth Month Guardian Stone</span>
                          <h6 className="font-display font-extrabold text-lg text-oasis-turquoise flex items-center gap-2">
                            <Star size={16} className="fill-[#028090]" />
                            {results.astrology.birthstone}
                          </h6>
                          <p className="text-xs text-slate-500 leading-relaxed font-sans font-medium">
                            {results.astrology.birthstoneDescription}
                          </p>
                        </div>

                        <div className="flex flex-col justify-center p-4 bg-teal-500/5 rounded-xl border border-teal-500/10 gap-2">
                          <div className="flex flex-col">
                            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wide">Biological Birth Flower</span>
                            <span className="font-display font-extrabold text-md text-oasis-turquoise-dark flex items-center gap-1">
                              <Flame size={14} className="text-oasis-pink flex-shrink-0 animate-pulse" />
                              {results.astrology.birthFlower}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#004e5a] font-medium leading-relaxed leading-3">
                            Embellishes your earthly presence with organic aesthetic traits representing longevity, luck, and deep creative passion.
                          </p>
                        </div>

                      </div>

                      {/* Synodic Lunar Moon Phase of Birth */}
                      <div className="p-6 bg-slate-900 border border-slate-800 text-white shadow-md rounded-2xl md:col-span-2 flex flex-col sm:flex-row gap-6 items-center">
                        <div className="text-6xl text-slate-100 bg-slate-800 w-24 h-24 rounded-full flex items-center justify-center animate-pulse shadow-inner border border-slate-700 select-none shrink-0">
                          {results.moonPhase.symbol}
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-400/20">Synodic Moon Phase on Birth Day</span>
                            <span className="text-slate-400 text-xs">Approximated Space Coordinate</span>
                          </div>
                          <h6 className="font-display font-extrabold text-xl text-white">{results.moonPhase.name}</h6>
                          <p className="text-xs text-slate-400 leading-relaxed font-sans font-medium">
                            {results.moonPhase.description}
                          </p>
                        </div>
                      </div>

                    </div>

                  </motion.div>
                )}

                {/* 3. MILESTONE TIMELINE LANDMARKS */}
                {activeTab === "milestones" && (
                  <motion.div 
                    key="tab-milestones"
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 15 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-6"
                  >
                    
                    <div className="flex flex-col gap-2 border-b border-slate-200 pb-3">
                      <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Star size={14} className="text-oasis-pink" />
                        Comprehensive Chronological Landmarks
                      </h4>
                      <p className="text-xs text-slate-500 font-sans font-medium">
                        Track exactly when you hit (or will reach) major mathematical coordinates counted in Days and Seconds elapsed.
                      </p>
                    </div>

                    <div className="relative border-l-2 border-slate-205/60 ml-3 pl-6 flex flex-col gap-6 py-2">
                      {results.milestones.map((milestone, idx) => {
                        const milestoneDateStr = milestone.date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
                        
                        return (
                          <div key={idx} className="relative group">
                            
                            {/* timeline circular bullet */}
                            <span className={`absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-2 transition-transform group-hover:scale-125 ${milestone.passed ? "bg-emerald-500 border-white shadow-sm shadow-emerald-500/20 ring-4 ring-emerald-100" : "bg-white border-slate-300 ring-4 ring-slate-100"}`} />
                            
                            <div className="p-4 bg-white border border-slate-200/90 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-slate-300 transition-colors">
                              <div className="flex flex-col gap-1">
                                <h5 className="font-display font-bold text-sm text-slate-800 flex items-center gap-1.5">
                                  {milestone.label}
                                </h5>
                                <p className="text-[11px] text-slate-400 font-mono tracking-wide">
                                  Calendar Date: {milestoneDateStr}
                                </p>
                              </div>

                              <div className="text-right shrink-0">
                                {milestone.passed ? (
                                  <div className="flex flex-col items-end">
                                    <span className="bg-emerald-50 text-emerald-700 font-extrabold text-xs px-2.5 py-1 rounded-lg border border-emerald-200">
                                      PASSED
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-semibold mt-1">
                                      ~{milestone.daysRemainingOrAgo.toLocaleString("en-US")} days ago
                                    </span>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-end">
                                    <span className="bg-[#eaebfe] text-oasis-indigo font-extrabold text-xs px-2.5 py-1 rounded-lg border border-[#cbcefc]">
                                      UPCOMING
                                    </span>
                                    <span className="text-[10px] text-oasis-indigo-dark font-bold mt-1 animate-pulse">
                                      ~{milestone.daysRemainingOrAgo.toLocaleString("en-US")} days left
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>

                  </motion.div>
                )}

                {/* 4. TEMPORAL COMPARISON SUITE (HISTORICAL & PERSISTENT COMPANIONS) */}
                {activeTab === "compare" && (
                  <motion.div 
                    key="tab-compare"
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 15 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col gap-6"
                  >
                    
                    {/* Add Custom Companion input suite */}
                    <div className="p-5 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col gap-4">
                      
                      <div className="flex items-center gap-2 text-slate-800">
                        <Users size={16} className="text-oasis-turquoise" />
                        <h4 className="font-display font-extrabold text-sm uppercase tracking-wide">Add Custom Companion Alignment Space</h4>
                      </div>

                      <form onSubmit={handleAddCustomProfile} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Companion Name</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. Partner, Sister, Mom"
                            value={newProfileName}
                            onChange={(e) => setNewProfileName(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:border-oasis-turquoise focus:bg-white transition-all font-semibold"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Companion DOB</label>
                          <input 
                            type="date" 
                            required
                            value={newProfileDob}
                            onChange={(e) => setNewProfileDob(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:border-oasis-turquoise focus:bg-white transition-all font-semibold"
                          />
                        </div>

                        <button 
                          type="submit"
                          className="flex items-center justify-center gap-1.5 bg-slate-900 text-white rounded-xl p-2.5 text-xs font-bold font-sans cursor-pointer hover:bg-slate-800 transition-colors shadow-md border-0"
                        >
                          <UserPlus size={13} />
                          Securely Register
                        </button>
                      </form>

                      {compareSuccessMessage && (
                        <div className="text-xs font-bold text-emerald-700 bg-emerald-50 rounded-lg p-2 border border-emerald-200">
                          {compareSuccessMessage}
                        </div>
                      )}
                    </div>

                    {/* Unified list of Custom and Historic Profiles */}
                    <div className="flex flex-col gap-3">
                      <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Globe size={11} className="text-[#fb8500]" />
                        Visionary & Registered Companions
                      </h4>

                      <div className="flex flex-col gap-2">
                        
                        {/* Render active custom companion register first */}
                        {customProfiles.map((p) => (
                          <div key={p.id} className="p-4 bg-white border border-teal-200/50 bg-[#028090]/5 rounded-xl flex items-center justify-between gap-4 hover:border-teal-300 transition-colors relative group">
                            
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-display font-bold text-sm text-slate-800">{p.name}</span>
                                <span className="px-2 py-0.2 text-[8px] font-extrabold bg-[#e2f1f3] text-[#004e5a] rounded">SECURE CUSTOM</span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 tracking-normal font-semibold">
                                DOB: {new Date(p.dob).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-xs font-bold text-emerald-800 font-mono">
                                {getRelativeDeltaString(p.dob)}
                              </span>

                              <button 
                                onClick={() => handleDeleteProfile(p.id)}
                                className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg border-0 bg-transparent cursor-pointer opacity-80 group-hover:opacity-100 transition-all"
                                title="Remove Profile"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                          </div>
                        ))}

                        {/* Render general historical figures */}
                        {HISTORICAL_PROFILES.map((p) => (
                          <div key={p.id} className="p-4 bg-white border border-slate-250 rounded-xl flex items-center justify-between gap-4 hover:border-slate-350 transition-colors">
                            
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-display font-bold text-sm text-slate-800">{p.name}</span>
                                <span className="px-2 py-0.2 text-[8px] font-extrabold bg-indigo-50 text-oasis-indigo border border-indigo-100 rounded">HISTORICAL VISIONARY</span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 font-semibold">
                                DOB: {new Date(p.dob).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                              </span>
                            </div>

                            <span className="text-xs font-bold text-slate-600 font-mono">
                              {getRelativeDeltaString(p.dob)}
                            </span>

                          </div>
                        ))}

                      </div>
                    </div>

                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </motion.section>
        )}

      </main>

      {/* 4. CUSTOM SEMANTIC FOOTER */}
      <footer id="app-footer" className="mt-16 bg-white border-t border-slate-200/80 py-8 relative z-10 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
            &copy; {new Date().getFullYear()} Oasis - Chronological Intelligence Suite
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button onClick={() => setActiveModal("features")} className="text-slate-500 hover:text-oasis-pink bg-none border-0 cursor-pointer">
              Calculations Guide
            </button>
            <span className="text-slate-200">|</span>
            <button onClick={() => setActiveModal("privacy")} className="text-slate-500 hover:text-oasis-pink bg-none border-0 cursor-pointer">
              Zero-Server Guarantee
            </button>
            <span className="text-slate-200">|</span>
            <button onClick={() => setActiveModal("about")} className="text-slate-500 hover:text-oasis-pink bg-none border-0 cursor-pointer">
              System Specifications
            </button>
          </div>
          <div>
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-extrabold bg-gradient-to-r from-oasis-turquoise/10 to-oasis-indigo/10 text-oasis-indigo border border-oasis-indigo/10">
              PROD RELEASE v1.0.0
            </span>
          </div>
        </div>
      </footer>

      {/* 5. MODAL DIALOG PORTALS (TRANSLUCENT BACKDROPS WITH MOTION) */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
            />

            {/* Modal Body Card */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-white rounded-3xl w-full max-w-lg border border-white shadow-2xl relative overflow-hidden p-6 sm:p-8 flex flex-col gap-5 z-10"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-oasis-turquoise to-oasis-pink" />
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-display font-extrabold text-xl text-slate-800">
                  {activeModal === "features" && "Oasis Calculations Guide"}
                  {activeModal === "privacy" && "Secured Sandbox Cryptography"}
                  {activeModal === "about" && "Oasis Specifications"}
                </h3>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 font-bold ml-auto cursor-pointer border-0 bg-transparent text-lg leading-none"
                  aria-label="Close modal"
                >
                  &times;
                </button>
              </div>

              {/* Content viewport */}
              <div className="text-xs text-slate-600 leading-relaxed font-sans font-medium flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
                
                {activeModal === "features" && (
                  <>
                    <p>
                      <strong>Oasis delivers authentic high-fidelity Gregorian time math</strong> by mapping individual month cycles directly to Earth leap coordinate years:
                    </p>
                    <ul className="list-disc pl-5 flex flex-col gap-2">
                      <li><strong>Double Calendar Deltas:</strong> Compare your birth date against dynamic Local Time today, or input custom target dates in the future.</li>
                      <li><strong>Synodic Month Tracker:</strong> Approximates your birth day moon phase based on the standard 29.53-day cycle from reference coordinates.</li>
                      <li><strong>Astral Personality Coordinates:</strong> Translates birth coordinates to Western Zodiac constellations and Lunar Zodiac elements.</li>
                      <li><strong>Exact Metric Milestones:</strong> Formulates exact days, weeks, accumulated hours, and total seconds lived.</li>
                    </ul>
                  </>
                )}

                {activeModal === "privacy" && (
                  <>
                    <p>
                      <strong>Your privacy is our core blueprint constraint.</strong>
                    </p>
                    <ul className="list-disc pl-5 flex flex-col gap-2">
                      <li><strong>Zero Ingress / Egress:</strong> Absolutely no tracking frameworks, metric analyzers, custom telemetry cookies, or background network sync packages exist in our code.</li>
                      <li><strong>Isolated Local Context:</strong> In compliance with sandboxing policies, calculations run purely inside your browser heap. No database records are transmitted.</li>
                      <li><strong>Compilers Verified:</strong> Safe offline compliance means you can operate this tool flawlessly without any cellular or active ethernet networks.</li>
                    </ul>
                  </>
                )}

                {activeModal === "about" && (
                  <>
                    <p>
                      <strong>Oasis Age Calculator & Cosmic Telemetrics</strong> is built using:
                    </p>
                    <ul className="list-disc pl-5 flex flex-col gap-2">
                      <li><strong>Platform:</strong> React 19 SPA running on top of Vite Bundler compiler engines.</li>
                      <li><strong>Style:</strong> Tailwind CSS v4 featuring modular custom theme fonts (Plus Jakarta Sans, Outfit, and JetBrains Mono).</li>
                      <li><strong>Calculations:</strong> Fully compliant with Gregorian Calendars and standard UTC boundaries.</li>
                      <li><strong>Engineering craft:</strong> Free of telemetry noise, unrequested mock services, or marketing fluff, delivering elite precision.</li>
                    </ul>
                  </>
                )}

              </div>

              {/* Footer */}
              <div className="flex items-center justify-end border-t border-slate-100 pt-3">
                <button 
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md transition-colors border-0"
                >
                  Understood
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
