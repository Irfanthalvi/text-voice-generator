"use client";

import { useState, useEffect, useRef } from "react";
import { useTTS, VoiceOption } from "@/hooks/useTTS";

// Inline SVG Icons
const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5z" /></svg>
);
const StopIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" /></svg>
);
const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const SparkleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </svg>
);

export default function Home() {
  const [text, setText] = useState("");
  const { voices, selectedVoice, setSelectedVoice, speak, stop, isSpeaking } = useTTS();
  const [downloading, setDownloading] = useState(false);
  const [speed, setSpeed] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!text || !selectedVoice) return;
    setDownloading(true);
    try {
      const lang = selectedVoice.lang.split('-')[0] || "en";
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text.substring(0, 200))}&tl=${lang}&client=tw-ob`;
      const link = document.createElement("a");
      link.href = url;
      link.download = `voice-${Date.now()}.mp3`;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 flex flex-col selection:bg-purple-500/30 overflow-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-5xl space-y-6">

          {/* Header Section - Modern & Balanced */}
          <div className="flex flex-col items-center text-center space-y-3 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-purple-400">
              <SparkleIcon />
              Next-Gen AI Voice Engine
            </div>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tighter bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
              MagicLight Voice
            </h1>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">
              Transform scripts into cinematic voiceovers with natural intonation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Input Area (8 cols) */}
            <div className="lg:col-span-12 xl:col-span-8 flex flex-col h-full">
              <div className="group relative h-full">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-1000"></div>
                <div className="relative bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col h-[420px]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                      Content Engine
                    </div>
                    <span className="text-[10px] text-zinc-600 uppercase tracking-widest">{text.length} characters</span>
                  </div>

                  <div className="relative flex-1 flex flex-col">
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="अपनी कहानी यहाँ लिखें..."
                      dir="auto"
                      className="w-full bg-transparent border-none focus:ring-0 text-xl md:text-2xl font-normal text-white placeholder:text-zinc-800 resize-none custom-scrollbar flex-1 mb-2"
                    />

                    {/* Narrator Controls Panel */}
                    <div className="absolute top-0 right-0 flex flex-col gap-2 pointer-events-none">
                      {isSpeaking && (
                        <div className="flex items-end gap-1 h-8 px-3 py-2 bg-purple-500/10 rounded-xl border border-purple-500/20 mb-2">
                          {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.4].map((h, i) => (
                            <div key={i} className="w-1 bg-purple-500 rounded-full animate-voice-pulse" style={{ height: `${h * 100}%`, animationDelay: `${i * 0.1}s`, animationDuration: `${0.4 + Math.random() * 0.4}s` }} />
                          ))}
                        </div>
                      )}

                      <div className="pointer-events-auto bg-[#0f0f0f] border border-white/5 rounded-2xl p-3 shadow-2xl space-y-3 w-40">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-500 font-bold uppercase">
                            <span>Speed</span>
                            <span className="text-purple-400">{speed.toFixed(1)}x</span>
                          </div>
                          <input
                            type="range" min="0.5" max="1.5" step="0.1"
                            value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
                            className="w-full accent-purple-500 h-1 rounded-lg cursor-pointer"
                          />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-500 font-bold uppercase">
                            <span>Emotion</span>
                            <span className="text-cyan-400">{pitch.toFixed(1)}</span>
                          </div>
                          <input
                            type="range" min="0.5" max="1.5" step="0.1"
                            value={pitch} onChange={(e) => setPitch(parseFloat(e.target.value))}
                            className="w-full accent-cyan-500 h-1 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating Action Bar */}
                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => isSpeaking ? stop() : speak(text, { rate: speed, pitch })}
                        disabled={!text}
                        className={`group flex items-center gap-2 px-6 h-11 rounded-full font-bold transition-all duration-300 ${isSpeaking
                          ? "bg-red-500/20 text-red-400 border border-red-500/30"
                          : "bg-white text-black hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                          }`}
                      >
                        {isSpeaking ? <StopIcon /> : <PlayIcon />}
                        {isSpeaking ? "Stop Story" : "Narrate Story"}
                      </button>

                      <button
                        onClick={handleDownload}
                        disabled={!text || downloading}
                        className="flex items-center gap-2 px-5 h-11 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-sm transition-all font-semibold disabled:opacity-50"
                      >
                        {downloading ? "..." : (
                          <>
                            <DownloadIcon />
                            Download MP3
                          </>
                        )}
                      </button>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-zinc-600 text-[10px] uppercase font-bold">
                      <span>44.1kHz</span>
                      <span className="w-1 h-1 rounded-full bg-zinc-800" />
                      <span>HQ</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar / Voice Options (4 cols) */}
            <div className="lg:col-span-12 xl:col-span-4 flex flex-col h-full">
              <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col h-[420px]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base">Voice Library</h3>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/5 text-[9px] text-zinc-500 font-bold border border-white/5 uppercase">
                    {voices.length} Voices
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar overflow-x-hidden" ref={scrollRef}>
                  {voices.map((voice) => (
                    <button
                      key={voice.id}
                      onClick={() => setSelectedVoice(voice)}
                      className={`w-full group relative flex flex-col items-start p-3.5 rounded-xl transition-all border ${selectedVoice?.id === voice.id
                        ? "bg-purple-600/10 border-purple-500/50 shadow-[0_4px_15px_rgba(139,92,246,0.1)]"
                        : "bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/[0.07]"
                        }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-semibold text-xs truncate pr-2">
                          {voice.name}
                        </span>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded border ${selectedVoice?.id === voice.id ? "bg-purple-500/20 border-purple-500/30 text-purple-300" : "bg-white/5 border-white/10 text-zinc-500"
                          }`}>
                          {voice.lang.split('-')[0].toUpperCase()}
                        </span>
                      </div>
                      {selectedVoice?.id === voice.id && (
                        <div className="absolute right-0 top-0 bottom-0 w-1 bg-purple-500 rounded-r-xl" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 px-6 border-t border-white/5 flex items-center justify-between bg-black/50 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-zinc-500 text-[10px]">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          API V2.4 Active
        </div>
        <div className="flex items-center gap-4 text-zinc-600 text-[9px] font-bold uppercase tracking-widest">
          <a href="#">Privacy</a><a href="#">Terms</a><span>© 2026 VOICEGEN AI</span>
        </div>
      </footer>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        @keyframes voice-pulse { 0%, 100% { transform: scaleY(1); opacity: 0.5; } 50% { transform: scaleY(1.5); opacity: 1; } }
        .animate-voice-pulse { animation: voice-pulse 1s ease-in-out infinite; transform-origin: bottom; }
      `}</style>
    </div>
  );
}
