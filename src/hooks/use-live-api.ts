import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import { floatTo16BitPCM, arrayBufferToBase64, AudioPlayback } from '../lib/audio-utils';

const MODEL = "gemini-3.1-flash-live-preview";

export interface Transcription {
  text: string;
  isModel: boolean;
  timestamp: number;
}

export function useLiveAPI() {
  const [isConnected, setIsConnected] = useState(false);
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  
  const aiRef = useRef<any>(null);
  const sessionRef = useRef<any>(null);
  const audioPlaybackRef = useRef<AudioPlayback | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const connect = useCallback(async (systemInstruction: string) => {
    if (isConnected) return;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      aiRef.current = ai;

      audioPlaybackRef.current = new AudioPlayback(24000);

      const sessionPromise = ai.live.connect({
        model: MODEL,
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            startMicrophone();
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle audio output
            const audioPart = message.serverContent?.modelTurn?.parts?.find(p => p.inlineData);
            if (audioPart?.inlineData?.data) {
              audioPlaybackRef.current?.playChunk(audioPart.inlineData.data);
            }

            // Handle transcription
            if (message.serverContent?.modelTurn?.parts) {
              const textParts = message.serverContent.modelTurn.parts.filter(p => p.text);
              if (textParts.length > 0) {
                const text = textParts.map(p => p.text).join(' ');
                setTranscriptions(prev => [...prev, { text, isModel: true, timestamp: Date.now() }]);
              }
            }

            // Handle user transcription
            if (message.serverContent?.turnComplete) {
              // Turn is complete
            }

            // Handle interruption
            if (message.serverContent?.interrupted) {
              audioPlaybackRef.current?.stop();
            }
          },
          onclose: () => {
            setIsConnected(false);
            stopMicrophone();
          },
          onerror: (error) => {
            console.error("Live API Error:", error);
            setIsConnected(false);
            stopMicrophone();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (error) {
      console.error("Failed to connect to Live API:", error);
    }
  }, [isConnected]);

  const disconnect = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
    }
    stopMicrophone();
    setIsConnected(false);
  }, []);

  const startMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = floatTo16BitPCM(inputData);
        const base64Data = arrayBufferToBase64(pcmData);

        if (sessionRef.current) {
          sessionRef.current.sendRealtimeInput({
            audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopMicrophone = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    isRecording,
    transcriptions,
    connect,
    disconnect
  };
}
