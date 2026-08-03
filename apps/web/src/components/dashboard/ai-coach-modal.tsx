"use client";

import { useState } from "react";
import { Bot, Send, X, Sparkles, User, RefreshCw } from "lucide-react";

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
  timestamp: string;
}

export function AICoachModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "ai",
      text: "Hello Arjun! I'm your HIGGS AI Coach. Based on your Capability Genome, you're at 81% alignment with Lead Frontend Engineer roles. How can I guide your growth today?",
      timestamp: "Just now",
    },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      let aiResponse = "Focusing on System Design and Advanced Algorithms will yield your highest impact (+18% score boost). Would you like a 4-week structured roadmap?";
      const lower = userMsg.text.toLowerCase();
      if (lower.includes("system design")) {
        aiResponse = "For System Design, start by mastering caching strategies, load balancing, and database partitioning. I recommend starting with the 'System Design Interview Guide' resource!";
      } else if (lower.includes("resume") || lower.includes("evidence")) {
        aiResponse = "Your evidence center quality is at 87%. Adding 2 real-world full-stack projects to your evidence center will increase overall confidence to 98%.";
      } else if (lower.includes("salary") || lower.includes("benchmark")) {
        aiResponse = "Your 842 HIGGS score places you in the Top 18% of Lead Frontend Engineer candidates across 12,542 benchmarked profiles.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "ai",
          text: aiResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-[#0b1022] border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.25)] flex flex-col h-[560px] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#1b2345] bg-[#0e142a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">HIGGS AI Coach</h3>
                <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/30">
                  BETA
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Personalized Career &amp; Capability Mentor</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1b2345] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  msg.sender === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-violet-600/30 text-violet-300 border border-violet-500/30"
                }`}
              >
                {msg.sender === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none"
                    : "bg-[#0e142a] border border-[#1e2648] text-slate-200 rounded-tl-none"
                }`}
              >
                <p>{msg.text}</p>
                <span className="text-[9px] text-slate-400 mt-1 block text-right opacity-70">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic">
              <RefreshCw className="w-3 h-3 animate-spin text-violet-400" />
              <span>HIGGS AI is formulating response...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-[#080c1b] border-t border-[#1b2345] flex items-center gap-2 overflow-x-auto text-[11px] custom-scrollbar">
          <button
            onClick={() => setInput("How do I improve System Design?")}
            className="px-2.5 py-1 rounded-lg bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-violet-500/40 whitespace-nowrap transition-all"
          >
            💡 System Design Tips
          </button>
          <button
            onClick={() => setInput("How to improve my evidence quality score?")}
            className="px-2.5 py-1 rounded-lg bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-violet-500/40 whitespace-nowrap transition-all"
          >
            📈 Evidence Quality
          </button>
          <button
            onClick={() => setInput("What is my Lead Frontend candidate ranking?")}
            className="px-2.5 py-1 rounded-lg bg-[#0e142a] border border-[#1e2648] text-slate-300 hover:text-white hover:border-violet-500/40 whitespace-nowrap transition-all"
          >
            🎯 Candidate Ranking
          </button>
        </div>

        {/* Input Controls */}
        <div className="p-3 border-t border-[#1b2345] bg-[#0e142a] flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask AI Coach for career & skill advice..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="flex-1 bg-[#080c1b] border border-[#1e2648] rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
          />
          <button
            onClick={handleSend}
            className="p-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white transition-all shadow-[0_0_10px_rgba(139,92,246,0.3)]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
