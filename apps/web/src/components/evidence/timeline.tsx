"use client";

import { useState } from "react";

interface TimelineEvent {
  id: string;
  sourceType: string;
  date: string;
  title: string;
  description: string;
  skills: string[];
}

export function EvidenceTimeline({ events }: { events: TimelineEvent[] }) {
  const [activeEvent, setActiveEvent] = useState<string | null>(null);

  // Mock data if empty
  const timelineData = events.length > 0 ? events : [
    {
      id: "1",
      sourceType: "GITHUB",
      date: "2023-11-15",
      title: "Contributed to open source Next.js project",
      description: "Implemented a complex authentication flow using NextAuth.js.",
      skills: ["React", "Authentication", "TypeScript"]
    },
    {
      id: "2",
      sourceType: "CERTIFICATION",
      date: "2024-02-10",
      title: "AWS Certified Solutions Architect",
      description: "Demonstrated knowledge of distributed systems and cloud architecture.",
      skills: ["Cloud Architecture", "AWS", "System Design"]
    },
    {
      id: "3",
      sourceType: "CLOUDINARY_FILE",
      date: "2024-05-01",
      title: "Senior Engineer Resume Update",
      description: "Added 2 years of experience leading a team of 5 engineers.",
      skills: ["Leadership", "Mentorship", "Agile"]
    }
  ];

  return (
    <div className="relative border-l border-indigo-500/30 ml-3 md:ml-6 space-y-12">
      {timelineData.map((event, index) => (
        <div 
          key={event.id} 
          className="relative pl-8 md:pl-12 group cursor-pointer"
          onMouseEnter={() => setActiveEvent(event.id)}
          onMouseLeave={() => setActiveEvent(null)}
        >
          {/* Node */}
          <div className={`absolute -left-[5px] top-1 w-3 h-3 rounded-full border-2 transition-all duration-300 ${
            activeEvent === event.id 
              ? "bg-indigo-500 border-indigo-400 scale-150 shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
              : "bg-slate-900 border-indigo-500/50 group-hover:border-indigo-400"
          }`} />
          
          {/* Content */}
          <div className={`glass-card p-5 transition-all duration-300 ${
            activeEvent === event.id ? "border-indigo-500/50 bg-slate-800/80" : "border-transparent"
          }`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded">
                  {event.sourceType.replace("_", " ")}
                </span>
                <span className="text-sm text-slate-400">{event.date}</span>
              </div>
            </div>
            
            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-indigo-300 transition-colors">
              {event.title}
            </h3>
            
            <p className="text-slate-400 text-sm mb-4 leading-relaxed">
              {event.description}
            </p>
            
            {/* Extracted Skills */}
            <div className="flex flex-wrap gap-2 mt-4">
              {event.skills.map(skill => (
                <span 
                  key={skill} 
                  className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                    activeEvent === event.id 
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" 
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
