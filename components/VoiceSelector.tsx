"use client";

import { VoiceOption } from "@/hooks/useTTS";

interface VoiceSelectorProps {
    voices: VoiceOption[];
    selectedVoice: VoiceOption | null;
    onSelect: (voice: VoiceOption) => void;
}

export default function VoiceSelector({ voices, selectedVoice, onSelect }: VoiceSelectorProps) {
    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="text-sm font-medium text-zinc-400 ml-1">Select Voice</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {voices.map((voice) => (
                    <button
                        key={voice.id}
                        onClick={() => onSelect(voice)}
                        className={`flex flex-col items-start p-3 rounded-xl transition-all duration-200 border ${selectedVoice?.id === voice.id
                                ? "bg-primary/20 border-primary shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                                : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                            }`}
                    >
                        <span className="text-sm font-semibold truncate w-full text-left">
                            {voice.name}
                        </span>
                        <span className="text-xs text-zinc-500 uppercase tracking-wider mt-1">
                            {voice.lang}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
