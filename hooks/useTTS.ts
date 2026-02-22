"use client";

import { useEffect, useState, useCallback } from "react";

export interface VoiceOption {
    id: string;
    name: string;
    lang: string;
    native: SpeechSynthesisVoice;
    isPremium?: boolean;
    isVirtual?: boolean;
}

export const useTTS = () => {
    const [voices, setVoices] = useState<VoiceOption[]>([]);
    const [selectedVoice, setSelectedVoice] = useState<VoiceOption | null>(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const loadVoices = useCallback(() => {
        let availableVoices = window.speechSynthesis.getVoices();

        // Some browsers need a slight delay or multiple attempts
        if (availableVoices.length === 0) {
            setTimeout(() => {
                availableVoices = window.speechSynthesis.getVoices();
                updateVoices(availableVoices);
            }, 100);
        } else {
            updateVoices(availableVoices);
        }
    }, [selectedVoice]);

    const updateVoices = (availableVoices: SpeechSynthesisVoice[]) => {
        const systemVoices = availableVoices.map((voice) => {
            const name = voice.name.toLowerCase();
            let gender = "";
            if (name.includes("male") || name.includes("david") || name.includes("mark") || name.includes("hemant") || name.includes("ravi") || name.includes("guy")) {
                gender = " (Man)";
            } else if (name.includes("female") || name.includes("zira") || name.includes("hazel") || name.includes("kalpana") || name.includes("heera") || name.includes("girl")) {
                gender = " (Woman)";
            }

            return {
                id: `${voice.name}-${voice.lang}`,
                name: `${voice.name}${gender}`,
                lang: voice.lang,
                native: voice,
                isPremium: voice.name.includes("Natural") || voice.name.includes("Online") || voice.name.includes("Neural"),
                isVirtual: false,
            };
        });

        // Virtual AI Voices - Only if system lacks them
        const virtualVoices: VoiceOption[] = [
            {
                id: "v-hi-generic",
                name: "Hindi AI (Narrator)",
                lang: "hi-IN",
                // @ts-ignore
                native: { name: "Hindi AI", lang: "hi-IN" } as SpeechSynthesisVoice,
                isPremium: true,
                isVirtual: true,
            },
            {
                id: "v-en-generic",
                name: "English AI (Narrator)",
                lang: "en-US",
                // @ts-ignore
                native: { name: "English AI", lang: "en-US" } as SpeechSynthesisVoice,
                isPremium: true,
                isVirtual: true,
            }
        ];

        const allVoices = [...systemVoices, ...virtualVoices];

        // Sort to bring Male voices and Premium voices to the top
        const sortedVoices = [...allVoices].sort((a, b) => {
            const aIsMale = a.name.includes("(Man)");
            const bIsMale = b.name.includes("(Man)");

            if (aIsMale && !bIsMale) return -1;
            if (!aIsMale && bIsMale) return 1;
            if (a.isPremium && !b.isPremium) return -1;
            if (!a.isPremium && b.isPremium) return 1;
            return 0;
        });

        setVoices(sortedVoices);

        // Auto-select a Male or Hindi voice by default
        if (!selectedVoice && sortedVoices.length > 0) {
            const defaultVoice = sortedVoices.find(v => v.name.includes("(Man)")) ||
                sortedVoices.find(v => v.lang.includes("hi")) ||
                sortedVoices[0];
            setSelectedVoice(defaultVoice);
        }
    };

    useEffect(() => {
        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
        return () => {
            if (window.speechSynthesis.onvoiceschanged !== undefined) {
                window.speechSynthesis.onvoiceschanged = null;
            }
        };
    }, [loadVoices]);

    const speak = async (text: string, options?: { rate?: number; pitch?: number }) => {
        if (!selectedVoice || !text) return;

        window.speechSynthesis.cancel();
        if ((window as any)._currentAudio) {
            (window as any)._currentAudio.pause();
            (window as any)._currentAudio = null;
        }

        setIsSpeaking(true);

        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

        for (let i = 0; i < sentences.length; i++) {
            if (!(window as any)._isStillSpeaking && i > 0) break;
            if (i === 0) (window as any)._isStillSpeaking = true;

            const sentence = sentences[i].trim();
            if (!sentence) continue;

            await new Promise<void>((resolve) => {
                if (selectedVoice.isVirtual) {
                    const lang = selectedVoice.lang.split('-')[0];
                    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(sentence)}&tl=${lang}&client=tw-ob`;

                    const audio = new Audio(url);
                    (window as any)._currentAudio = audio;

                    audio.onended = () => setTimeout(resolve, 300);
                    audio.onerror = () => {
                        const fallback = window.speechSynthesis.getVoices().find(v => v.lang.includes(lang));
                        if (fallback) {
                            const utt = new SpeechSynthesisUtterance(sentence);
                            utt.voice = fallback;
                            utt.rate = options?.rate ?? 0.85;
                            utt.onend = () => setTimeout(resolve, 300);
                            window.speechSynthesis.speak(utt);
                        } else {
                            resolve();
                        }
                    };
                    audio.play().catch(resolve);
                } else {
                    const utterance = new SpeechSynthesisUtterance(sentence);
                    utterance.voice = selectedVoice.native;
                    utterance.rate = options?.rate ?? 0.85;
                    utterance.pitch = options?.pitch ?? 1.0;
                    utterance.onend = () => setTimeout(resolve, 300);
                    utterance.onerror = () => resolve();
                    window.speechSynthesis.speak(utterance);
                }
            });
        }

        setIsSpeaking(false);
        (window as any)._isStillSpeaking = false;
    };

    const stop = () => {
        (window as any)._isStillSpeaking = false;
        window.speechSynthesis.cancel();
        if ((window as any)._currentAudio) {
            (window as any)._currentAudio.pause();
            (window as any)._currentAudio = null;
        }
        setIsSpeaking(false);
    };

    return {
        voices,
        selectedVoice,
        setSelectedVoice,
        speak,
        stop,
        isSpeaking,
    };
};
