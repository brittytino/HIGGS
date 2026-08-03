"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Code2,
  Lightbulb,
  MessageSquare,
  Network,
  Zap,
  BookOpen,
  User,
  RefreshCw,
  Layers,
  Dna,
  Brain,
  FileText,
  BarChart3,
  Target,
  GraduationCap,
  Landmark,
  Users,
  Briefcase,
  CheckCircle2,
  Share2,
  Lock,
  ArrowRight,
  Play,
  Calendar,
  Linkedin,
  Twitter,
  Globe,
  Github,
  TrendingUp,
  Sparkles,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // 8 Capability Domains for Radar & Orbital Graphic
  const domains = [
    { id: "tech", label: "Technical Depth", icon: Code2, score: 92, angle: 270 },
    { id: "problem", label: "Problem Solving", icon: Lightbulb, score: 95, angle: 315 },
    { id: "comm", label: "Communication", icon: MessageSquare, score: 81, angle: 0 },
    { id: "learning", label: "Learning", icon: BookOpen, score: 90, angle: 45 },
    { id: "exec", label: "Execution", icon: Zap, score: 88, angle: 90 },
    { id: "adapt", label: "Adaptability", icon: RefreshCw, score: 85, angle: 135 },
    { id: "lead", label: "Leadership", icon: User, score: 87, angle: 180 },
    { id: "systems", label: "Systems Thinking", icon: Network, score: 89, angle: 225 },
  ];

  // Helper calculation for SVG Radar Chart vertices
  const getRadarPoint = (index: number, total: number, radius: number, scorePercent: number = 1) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = radius * scorePercent;
    const x = 160 + r * Math.cos(angle);
    const y = 160 + r * Math.sin(angle);
    return { x, y };
  };

  const totalDomains = domains.length;
  const radarRadius = 110;
  const polygonPoints = domains
    .map((d, i) => {
      const pt = getRadarPoint(i, totalDomains, radarRadius, d.score / 100);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  return (
    <div className="relative min-h-screen bg-[#030712] text-slate-100 selection:bg-indigo-500/30 selection:text-white font-sans overflow-x-hidden">
      
      {/* ─── NAVBAR ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#030712]/80 border-b border-indigo-500/10 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <Image
              src="/logo.png"
              alt="HIGGS.AI Logo"
              width={650}
              height={200}
              className="h-10 sm:h-12 w-auto max-w-[200px] object-contain"
              priority
            />
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#platform" className="hover:text-white transition-colors">Platform</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="#genome" className="hover:text-white transition-colors">Capability Genome</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            <Link
              href="/sign-in"
              className="text-sm font-medium text-slate-300 hover:text-white px-4 py-2 rounded-lg transition-colors"
            >
              Login
            </Link>
            <Link
              href="/sign-up"
              className="btn-primary text-sm px-5 py-2.5 rounded-lg flex items-center gap-2"
            >
              <span>Request Demo</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ─── HERO SECTION ──────────────────────────────────────────────────────── */}
      <section className="relative pt-12 pb-24 lg:pt-20 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Hero Text */}
          <div className="lg:col-span-7 space-y-8 text-left">

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-white">
              From Evidence <br />
              to <span className="gradient-text">Intelligence.</span>
            </h1>

            {/* Paragraph */}
            <p className="text-slate-300 text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed font-normal">
              HIGGS transforms fragmented evidence into a living <strong className="text-white font-semibold">Capability Genome</strong>—enabling organizations and institutions to understand, benchmark, and develop human potential through explainable AI.
            </p>

            {/* CTA Group */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/dashboard"
                className="btn-primary px-7 py-3.5 text-base rounded-xl font-semibold shadow-[0_0_25px_rgba(99,102,241,0.4)] hover:shadow-[0_0_35px_rgba(99,102,241,0.7)] transition-all flex items-center gap-2 group"
              >
                <span>Explore Platform</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#genome"
                className="btn-ghost px-6 py-3.5 text-base rounded-xl font-medium border border-indigo-500/20 hover:border-indigo-500/40 bg-indigo-950/20 hover:bg-indigo-900/30 flex items-center gap-2 text-slate-200 transition-all"
              >
                <Play className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
                <span>View Capability Genome</span>
              </a>
            </div>
          </div>

          {/* Right Hero Visual: Orbital Capability Genome Graphic */}
          <div className="lg:col-span-5 relative flex justify-center items-center py-6">
            <div className="relative w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] flex items-center justify-center">
              
              {/* Outer Ambient Glow */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-600/20 via-purple-600/20 to-cyan-500/20 blur-3xl pointer-events-none animate-pulse-subtle" />

              {/* Orbital Rings */}
              <div className="absolute inset-4 rounded-full border border-indigo-500/15 animate-spin-slow" />
              <div className="absolute inset-16 rounded-full border border-dashed border-purple-500/20 animate-spin-reverse-slow" />
              <div className="absolute inset-28 rounded-full border border-indigo-500/25" />

              {/* Connecting Beam SVG Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
                {domains.map((d) => {
                  const rad = (d.angle * Math.PI) / 180;
                  const x2 = 200 + 160 * Math.cos(rad);
                  const y2 = 200 + 160 * Math.sin(rad);
                  return (
                    <g key={d.id}>
                      <line
                        x1="200"
                        y1="200"
                        x2={x2}
                        y2={y2}
                        stroke="rgba(99,102,241,0.2)"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <circle cx={x2} cy={y2} r="2" fill="#8b5cf6" />
                    </g>
                  );
                })}
              </svg>

              {/* Central Glowing H Node */}
              <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border-2 border-indigo-500/50 shadow-[0_0_50px_rgba(99,102,241,0.5)] flex flex-col items-center justify-center p-2 text-center group cursor-pointer">
                <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-400/30 mb-1 group-hover:scale-110 transition-transform">
                  <span className="text-3xl font-black gradient-text">H</span>
                </div>
                <span className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">Capability Genome</span>
                <span className="text-[8px] text-indigo-400 font-mono">Computed Live</span>
              </div>

              {/* 8 Orbital Domain Nodes */}
              {domains.map((d) => {
                const rad = (d.angle * Math.PI) / 180;
                const r = 160;
                const x = 200 + r * Math.cos(rad);
                const y = 200 + r * Math.sin(rad);
                const IconComp = d.icon;
                const isHovered = hoveredNode === d.id;

                return (
                  <div
                    key={d.id}
                    className="absolute z-20 transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${(x / 400) * 100}%`, top: `${(y / 400) * 100}%` }}
                    onMouseEnter={() => setHoveredNode(d.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <div
                      className={`relative flex flex-col items-center cursor-pointer group ${
                        isHovered ? "scale-125 z-30" : "hover:scale-110"
                      }`}
                    >
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0a0f1e]/90 border border-indigo-500/30 group-hover:border-indigo-400 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] flex items-center justify-center text-indigo-300 group-hover:text-white transition-all backdrop-blur-md">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="mt-1 text-[10px] sm:text-xs font-medium text-slate-300 whitespace-nowrap bg-[#030712]/80 px-2 py-0.5 rounded-full border border-indigo-500/20 backdrop-blur-md shadow-md">
                        {d.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>

      {/* ─── WHAT IS HIGGS? ───────────────────────────────────────────────────── */}
      <section id="platform" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative border-t border-indigo-500/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Title & Overview */}
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono">
              WHAT IS HIGGS?
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              Holistic Intelligence Genome Generation System
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              HIGGS is an AI-native capability intelligence platform that continuously analyzes evidence, infers competencies, and constructs a dynamic Capability Genome for every individual. Instead of measuring what people know, it models what they are capable of doing.
            </p>
          </div>

          {/* Right 3 Feature Glass Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            {/* Card 1 */}
            <div className="glass-card p-6 rounded-2xl border border-indigo-500/15 bg-slate-900/40 hover:border-indigo-500/35 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Evidence Intelligence</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Transform resumes, projects, GitHub repositories, certifications, assessments, and simulations into structured capability signals.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-card p-6 rounded-2xl border border-purple-500/15 bg-slate-900/40 hover:border-purple-500/35 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition-transform">
                <Dna className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Capability Genome</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generate a living, multi-dimensional capability model that evolves as new evidence is continuously added.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-card p-6 rounded-2xl border border-cyan-500/15 bg-slate-900/40 hover:border-cyan-500/35 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Explainable AI</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every capability score is backed by evidence, confidence levels, and transparent reasoning.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ─── HOW IT WORKS: INTELLIGENCE PIPELINE ─────────────────────────────── */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-indigo-500/10 relative">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono">
            HOW IT WORKS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Intelligence Pipeline
          </h2>
        </div>

        {/* 6 Pipeline Steps */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 relative">
          {[
            { step: 1, label: "Evidence", icon: FileText, desc: "Raw input ingestion" },
            { step: 2, label: "Knowledge Graph", icon: Network, desc: "Graph node creation" },
            { step: 3, label: "Capability Inference", icon: Brain, desc: "GNN scoring engine" },
            { step: 4, label: "Capability Genome", icon: Dna, desc: "Living profile model" },
            { step: 5, label: "Industry Benchmark", icon: BarChart3, desc: "Peer group percentile" },
            { step: 6, label: "AI Recommendations", icon: Target, desc: "Growth roadmap" },
          ].map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div key={item.step} className="relative flex flex-col items-center text-center group">
                {/* Step Circle */}
                <div className="w-16 h-16 rounded-full bg-[#0a0f1e] border-2 border-indigo-500/30 group-hover:border-indigo-400 group-hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] flex items-center justify-center text-indigo-300 group-hover:text-white transition-all mb-4 relative z-10">
                  <IconComponent className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{item.label}</h3>
                <span className="text-[11px] text-slate-400">{item.desc}</span>

                {/* Arrow Connector for larger screens */}
                {idx < 5 && (
                  <div className="hidden lg:block absolute top-8 left-[65%] w-[70%] h-[2px] bg-gradient-to-r from-indigo-500/40 via-purple-500/30 to-transparent z-0 pointer-events-none">
                    <ChevronRight className="w-4 h-4 text-indigo-400 absolute right-0 -top-[7px]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-400 mt-12 max-w-2xl mx-auto font-mono">
          Every interaction strengthens the intelligence model and continuously updates the individual's workforce capability profile.
        </p>
      </section>

      {/* ─── THE COMPLETE HUMAN CAPABILITY MODEL ────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-indigo-500/10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono">
            THE COMPLETE HUMAN CAPABILITY MODEL
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {[
            { label: "Technical Excellence", icon: Code2 },
            { label: "Problem Solving", icon: Lightbulb },
            { label: "Communication", icon: MessageSquare },
            { label: "Systems Thinking", icon: Network },
            { label: "Execution", icon: Zap },
            { label: "Learning Agility", icon: BookOpen },
            { label: "Leadership", icon: User },
            { label: "Adaptability", icon: RefreshCw },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="glass-card p-5 rounded-xl border border-indigo-500/10 bg-slate-900/30 hover:border-indigo-500/30 flex flex-col items-center text-center group transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-slate-200">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── CAPABILITY GENOME PREVIEW & AI RECOMMENDATIONS ─────────────────── */}
      <section id="genome" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-indigo-500/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Capability Genome Preview */}
          <div className="lg:col-span-7 glass-card p-6 sm:p-8 rounded-3xl border border-indigo-500/20 bg-[#0a0f1e]/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono">
                  CAPABILITY GENOME PREVIEW
                </span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  Live Data
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
                {/* Radar Chart SVG */}
                <div className="relative w-full aspect-square max-w-[280px] mx-auto flex items-center justify-center">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 320 320">
                    {/* Concentric Octagons */}
                    {[0.2, 0.4, 0.6, 0.8, 1].map((scale, sIdx) => {
                      const octPoints = domains
                        .map((_, i) => {
                          const pt = getRadarPoint(i, totalDomains, radarRadius * scale);
                          return `${pt.x},${pt.y}`;
                        })
                        .join(" ");
                      return (
                        <polygon
                          key={sIdx}
                          points={octPoints}
                          fill="none"
                          stroke="rgba(99, 102, 241, 0.15)"
                          strokeWidth="1"
                        />
                      );
                    })}

                    {/* Axes */}
                    {domains.map((_, i) => {
                      const pt = getRadarPoint(i, totalDomains, radarRadius);
                      return (
                        <line
                          key={i}
                          x1="160"
                          y1="160"
                          x2={pt.x}
                          y2={pt.y}
                          stroke="rgba(99, 102, 241, 0.2)"
                          strokeWidth="1"
                        />
                      );
                    })}

                    {/* Filled Radar Polygon */}
                    <polygon
                      points={polygonPoints}
                      fill="rgba(99, 102, 241, 0.25)"
                      stroke="#8b5cf6"
                      strokeWidth="2.5"
                    />

                    {/* Vertices Dots */}
                    {domains.map((d, i) => {
                      const pt = getRadarPoint(i, totalDomains, radarRadius, d.score / 100);
                      return (
                        <g key={d.id}>
                          <circle cx={pt.x} cy={pt.y} r="4" fill="#a5b4fc" stroke="#6366f1" strokeWidth="2" />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Domain Score Breakdown */}
                <div className="space-y-2.5">
                  {domains.map((d) => (
                    <div key={d.id} className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">{d.label}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                            style={{ width: `${d.score}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-white w-6 text-right">{d.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Overall Score Box */}
            <div className="mt-8 p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/20 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-medium block">Overall Capability Score</span>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-white">842</span>
                  <span className="text-xs font-bold text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded-md border border-indigo-500/30">
                    Top 18%
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 block">High Potential - Industry Ready</span>
              </div>
              <Link href="/sign-up" className="btn-primary text-xs px-4 py-2 rounded-lg">
                Full Profile →
              </Link>
            </div>
          </div>

          {/* Right Column: AI Recommendations */}
          <div className="lg:col-span-5 glass-card p-6 sm:p-8 rounded-3xl border border-indigo-500/20 bg-[#0a0f1e]/80 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono mb-6 block">
                AI RECOMMENDATIONS
              </span>

              <div className="space-y-4">
                {/* Recommendation 1 */}
                <div className="p-4 rounded-xl bg-slate-900/50 border border-indigo-500/15 flex items-start gap-4 hover:border-indigo-500/30 transition-all">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Improve Systems Thinking</h4>
                      <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                        +9 Capability Points
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Strengthen analytical and systemic problem-solving approaches.
                    </p>
                  </div>
                </div>

                {/* Recommendation 2 */}
                <div className="p-4 rounded-xl bg-slate-900/50 border border-indigo-500/15 flex items-start gap-4 hover:border-indigo-500/30 transition-all">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Complete Backend Simulation</h4>
                      <span className="text-xs font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                        +14 Capability Points
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Hands-on practice to enhance technical depth and execution.
                    </p>
                  </div>
                </div>

                {/* Recommendation 3 */}
                <div className="p-4 rounded-xl bg-slate-900/50 border border-indigo-500/15 flex items-start gap-4 hover:border-indigo-500/30 transition-all">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Practice Technical Communication</h4>
                      <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                        +6 Capability Points
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Improve clarity in conveying technical ideas and insights.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-indigo-500/10 flex items-center justify-between text-xs text-slate-400">
              <span>Continuously updating</span>
              <span className="text-indigo-400 font-medium cursor-pointer hover:underline">
                Explore Engine Roadmap →
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* ─── INTELLIGENCE THAT DRIVES BETTER DECISIONS ──────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-indigo-500/10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono">
            INTELLIGENCE THAT DRIVES BETTER DECISIONS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 */}
          <div className="glass-card p-6 rounded-2xl border border-indigo-500/15 bg-slate-900/40 hover:border-indigo-500/35 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">For Students</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Understand strengths, identify gaps, and continuously improve career readiness.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card p-6 rounded-2xl border border-purple-500/15 bg-slate-900/40 hover:border-purple-500/35 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition-transform">
              <Landmark className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">For Institutions</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Measure learning outcomes using evidence-driven capability intelligence.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card p-6 rounded-2xl border border-cyan-500/15 bg-slate-900/40 hover:border-cyan-500/35 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">For Recruiters</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Identify talent through demonstrated capability rather than resume keywords.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-card p-6 rounded-2xl border border-emerald-500/15 bg-slate-900/40 hover:border-emerald-500/35 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">For Enterprises</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Benchmark workforce capabilities and accelerate strategic talent development.
            </p>
          </div>

        </div>
      </section>

      {/* ─── OUR CORE PRINCIPLES ────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-indigo-500/10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase font-mono">
            OUR CORE PRINCIPLES
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Evidence First", icon: CheckCircle2 },
            { label: "Explainable AI", icon: Share2 },
            { label: "Continuous Intelligence", icon: RefreshCw },
            { label: "Human-Centered", icon: User },
            { label: "Capability Focused", icon: Target },
            { label: "Privacy by Design", icon: Lock },
          ].map((p) => {
            const IconComp = p.icon;
            return (
              <div
                key={p.label}
                className="glass-card p-4 rounded-xl border border-indigo-500/10 bg-slate-900/30 flex items-center gap-3 hover:border-indigo-500/30 transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                  <IconComp className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">{p.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── BOTTOM CTA BANNER ──────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
        <div className="relative rounded-3xl p-10 sm:p-16 overflow-hidden bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/30 shadow-[0_0_50px_rgba(99,102,241,0.25)] text-center">
          
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Intelligence Begins With <span className="gradient-text">Evidence.</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
              Move beyond traditional assessments and discover how AI can model human capability through continuous evidence and explainable intelligence.
            </p>

            <div className="flex flex-wrap gap-4 justify-center items-center pt-4">
              <Link
                href="/sign-up"
                className="btn-primary px-8 py-3.5 text-base rounded-xl font-semibold flex items-center gap-2 shadow-[0_0_25px_rgba(99,102,241,0.5)]"
              >
                <span>Explore Platform</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/sign-in"
                className="btn-ghost px-7 py-3.5 text-base rounded-xl font-medium border border-indigo-500/30 hover:bg-indigo-950/40 text-slate-200 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>Request Demo</span>
              </Link>
            </div>
          </div>

          {/* Background mesh decoration */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-indigo-500/10 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-slate-400 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-block">
              <Image
                src="/logo.png"
                alt="HIGGS.AI Logo"
                width={650}
                height={200}
                className="h-10 w-auto max-w-[180px] object-contain"
              />
            </Link>
            <p className="text-slate-400">
              Holistic Intelligence Genome Generation System | AI Capability Intelligence Platform
            </p>
          </div>

          {/* Links Column 1 */}
          <div className="md:col-span-3 flex flex-col gap-2">
            <a href="#platform" className="hover:text-white transition-colors">Platform</a>
            <a href="#technology" className="hover:text-white transition-colors">Technology</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">Documentation</a>
          </div>

          {/* Links Column 2 */}
          <div className="md:col-span-2 flex flex-col gap-2">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>

          {/* Copyright & Social */}
          <div className="md:col-span-2 flex flex-col items-end gap-3 text-right">
            <span>© 2026 Higgs. All rights reserved.</span>
            <div className="flex items-center gap-4 text-slate-400">
              <a href="#" className="hover:text-indigo-400 transition-colors"><Linkedin className="w-4 h-4" /></a>
              <a href="#" className="hover:text-indigo-400 transition-colors"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="hover:text-indigo-400 transition-colors"><Globe className="w-4 h-4" /></a>
              <a href="#" className="hover:text-indigo-400 transition-colors"><Github className="w-4 h-4" /></a>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
