import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Stethoscope, AlertTriangle, ArrowRight, CornerDownRight, User } from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: Date;
}

const INS_FAQ = [
  { label: "Sudden toothache relief", query: "What should I do for a sudden toothache?" },
  { label: "Gums bleed during floss", query: "Why do my gums bleed when flossing?" },
  { label: "Clinic cosmetic whitening", query: "Can you explain how professional teeth whitening works at Aura Dental?" },
  { label: "Recommended scaling habits", query: "How often should I schedule a professional dental cleaning?" },
];

export default function AITriage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-welcome",
      sender: "ai",
      text: `### Welcome to Aura Dental AI Triage Concierge! 👋

I am **Dr. Dental**, your digital oral health adviser. I can help answer question parameters, explain general procedures, diagnose temporary care, and suggest active remedies.

**How can I support you today?** 
*Feel free to write your symptoms or select one of the quick-assess buttons below.*`,
      timestamp: new Date(),
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: "user-" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setLoading(true);

    try {
      const res = await fetch("/api/gemini/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          chatHistory: messages.map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reach AI concierge.");

      const aiMsg: Message = {
        id: "ai-" + Date.now(),
        sender: "ai",
        text: data.response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          sender: "ai",
          text: `⚠️ **I apologize, but I am experiencing issues parsing your diagnostic parameters.** Could you please check your internet connection and verify that your Gemini API key is active?`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const parseMessageText = (text: string) => {
    // Basic Markdown Parser for Bold, Bullet points, Headers
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Check for headings (###, ##, #)
      if (line.startsWith("###")) {
        return <h4 key={idx} className="text-sm font-bold text-teal-900 mt-3 mb-1.5">{line.replace("###", "").trim()}</h4>;
      }
      if (line.startsWith("##")) {
        return <h3 key={idx} className="text-base font-extrabold text-teal-950 mt-4 mb-2">{line.replace("##", "").trim()}</h3>;
      }
      if (line.startsWith("#")) {
        return <h2 key={idx} className="text-lg font-black text-slate-900 mt-4 mb-2">{line.replace("#", "").trim()}</h2>;
      }

      // Check for bullet points (*)
      if (line.startsWith("* ")) {
        return (
          <div key={idx} className="flex items-start gap-1.5 ml-2.5 my-1 text-xs text-slate-700 leading-relaxed">
            <CornerDownRight className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
            <span>{processBoldText(line.substring(2))}</span>
          </div>
        );
      }

      // Default paragraph
      if (!line.trim()) return <div key={idx} className="h-2"></div>;

      return <p key={idx} className="my-1 text-xs text-slate-700 leading-normal">{processBoldText(line)}</p>;
    });
  };

  const processBoldText = (str: string) => {
    const parts = str.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-slate-900">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Triage Info Panel Column */}
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-teal-800">
            <Stethoscope className="w-5 h-5 text-teal-600 animate-pulse" />
            <h3 className="font-bold text-slate-900 text-sm">Interactive AI Triage</h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Powered by Gemini, our specialized clinical care virtual assistant simplifies symptom exploration. 
            Dr. Dental helps decipher discomfort levels and charts hygiene improvement recommendations.
          </p>

          <div className="aspect-video bg-teal-50 border border-teal-100 rounded-xl p-3 flex flex-col justify-between text-teal-900">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold bg-teal-200/50 text-teal-800 px-2 py-0.5 rounded">Clinic Location</span>
              <p className="text-xs font-semibold">Teeth Whitening, Orthodontics, and Diagnostics</p>
            </div>
            <p className="text-[10px] text-teal-700">Open Mon - Sat • 08:00 AM - 06:00 PM</p>
          </div>
        </div>

        {/* Disclaimer Board */}
        <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-4 space-y-2 text-amber-900">
          <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" /> Virtual Adviser Disclaimer
          </div>
          <p className="text-[10px] leading-relaxed text-amber-800">
            Dr. Dental AI Concierge provides educational evaluations and triage recommendations. 
            All insights are for context informational scope and do NOT represent professional medical diagnosis, physical examinations, or clinical prescription plans.
          </p>
        </div>
      </div>

      {/* Main Chat Assistant Window */}
      <div className="md:col-span-2 bg-white border border-slate-200 rounded-3xl h-[560px] flex flex-col justify-between overflow-hidden shadow-xs">
        {/* Chat Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-400 to-emerald-500 flex items-center justify-center font-bold text-slate-950 shadow">
              🩺
            </div>
            <div>
              <h4 className="font-bold text-sm">Dr. Dental AI Concierge</h4>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                Gemini-Powered Smart Assistant
              </span>
            </div>
          </div>
        </div>

        {/* Messaging Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
          {messages.map((m) => (
            <div key={m.id} className={`flex items-start gap-2.5 ${m.sender === "user" ? "flex-row-reverse" : ""}`}>
              {/* Profile icon */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                m.sender === "user" ? "bg-teal-700 text-white" : "bg-gradient-to-br from-slate-800 to-slate-950 text-white"
              }`}>
                {m.sender === "user" ? <User className="w-4 h-4" /> : "🩺"}
              </div>

              {/* Message text card */}
              <div className={`max-w-[82%] rounded-2xl p-4 shadow-2xs ${
                m.sender === "user" 
                  ? "bg-slate-900 text-white rounded-tr-none text-xs leading-normal"
                  : "bg-white border border-slate-100 text-slate-800 rounded-tl-none pr-6"
              }`}>
                {m.sender === "user" ? (
                  <p className="whitespace-pre-line">{m.text}</p>
                ) : (
                  <div className="space-y-1">{parseMessageText(m.text)}</div>
                )}
                <span className={`block text-[9px] mt-1 text-right ${m.sender === "user" ? "text-slate-300" : "text-slate-400"}`}>
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs">
                🩺
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-4 space-y-1 shadow-2xs w-[120px]">
                <div className="flex items-center gap-1 justify-center py-2">
                  <span className="w-1.5 h-1.5 bg-teal-600 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-teal-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-teal-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Suggestions Quick Buttons */}
        <div className="px-4 py-2 bg-slate-100/50 border-t border-slate-150 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
          {INS_FAQ.map((faq, idx) => (
            <button
              key={idx}
              disabled={loading}
              onClick={() => handleSendMessage(faq.query)}
              className="px-3 py-1 bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200 rounded-lg text-[10px] text-slate-700 font-semibold whitespace-nowrap shrink-0 transition cursor-pointer"
            >
              {faq.label}
            </button>
          ))}
        </div>

        {/* Message Input Form */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputVal);
          }}
          className="p-3 bg-white border-t border-slate-200 flex gap-2 items-center"
        >
          <input
            id="triage-chat-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={loading}
            placeholder="Describe your dental discomfort indices or ask general oral hygienic questions..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:ring-1 focus:ring-teal-500 outline-none"
          />
          <button
            id="triage-send-btn"
            type="submit"
            disabled={loading || !inputVal.trim()}
            className="p-2 bg-teal-800 text-white rounded-xl hover:bg-teal-950 transition cursor-pointer disabled:bg-slate-200 disabled:text-slate-400"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
