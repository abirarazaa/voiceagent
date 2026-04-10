import { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  PhoneOff, 
  User, 
  Clock, 
  MessageSquare, 
  Activity, 
  ShieldCheck, 
  Mic, 
  MicOff,
  Volume2,
  Info,
  History,
  Settings,
  ChevronRight,
  Headphones
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useLiveAPI } from '@/src/hooks/use-live-api';
import { cn } from '@/lib/utils';

const SYSTEM_INSTRUCTION = `
You are Aura, a highly professional and empathetic AI voice agent for "Nexus Solutions" customer support.
Your goal is to handle customer queries efficiently and warmly.

Key Guidelines:
1. Tone: Professional, calm, and helpful.
2. Context: You handle queries about product support, billing, and technical troubleshooting.
3. Behavior: 
   - Acknowledge the customer's issue immediately.
   - Ask clarifying questions if needed.
   - Provide clear, step-by-step solutions.
   - If you cannot solve something, explain that you'll escalate it to a human supervisor.
4. Voice: Keep responses concise and natural for a voice conversation. Avoid long lists.

Current Customer Context (Mock):
- Name: Sarah Mitchell
- Account Status: Premium
- Last Interaction: 2 days ago (Billing inquiry)
- Current Issue: "My dashboard is not loading data."
`;

export default function App() {
  const { isConnected, isRecording, transcriptions, connect, disconnect } = useLiveAPI();
  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isConnected) {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isConnected]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcriptions]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleCall = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect(SYSTEM_INSTRUCTION);
    }
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#0A0A0B] text-slate-200 font-sans selection:bg-indigo-500/30">
        {/* Header */}
        <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Headphones className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight text-white">Aura <span className="text-indigo-400">Voice</span></h1>
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Nexus Solutions AI Agent</p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                <span className="text-xs font-medium text-slate-400">{isConnected ? 'System Online' : 'System Ready'}</span>
              </div>
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-white/5">
                  <Settings className="w-5 h-5" />
                </Button>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                  AR
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-88px)]">
          {/* Left Sidebar: Customer Info */}
          <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
            <Card className="bg-white/[0.02] border-white/5 backdrop-blur-sm shadow-2xl">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-2 py-0">Premium Account</Badge>
                  <Tooltip>
                    <TooltipTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon-xs" }), "h-6 w-6 text-slate-500")}>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent>Customer ID: #NX-8821</TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center shadow-inner">
                    <User className="w-7 h-7 text-slate-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-white">Sarah Mitchell</CardTitle>
                    <CardDescription className="text-slate-500">San Francisco, CA</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Last Contact</p>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      <span>2 days ago</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Sentiment</p>
                    <div className="flex items-center gap-2 text-sm text-emerald-400">
                      <Activity className="w-3.5 h-3.5" />
                      <span>Positive</span>
                    </div>
                  </div>
                </div>
                
                <Separator className="bg-white/5" />
                
                <div className="space-y-3">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Active Issue</p>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-sm text-slate-300 leading-relaxed">
                    "My dashboard is not loading data after the latest update."
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Quick Actions</p>
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" className="justify-start gap-2 bg-transparent border-white/10 hover:bg-white/5 text-slate-300 h-9">
                      <History className="w-4 h-4" />
                      View Call History
                    </Button>
                    <Button variant="outline" className="justify-start gap-2 bg-transparent border-white/10 hover:bg-white/5 text-slate-300 h-9">
                      <ShieldCheck className="w-4 h-4" />
                      Verify Identity
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/[0.02] border-white/5 flex-1 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">System Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px] pr-4">
                  <div className="space-y-3">
                    {[
                      { time: '10:42:01', msg: 'Aura Agent Initialized' },
                      { time: '10:42:05', msg: 'Voice Modality: Zephyr' },
                      { time: '10:42:10', msg: 'Waiting for incoming stream...' },
                      { time: '10:42:45', msg: 'Microphone permissions granted' },
                    ].map((log, i) => (
                      <div key={i} className="flex gap-3 text-[11px] font-mono">
                        <span className="text-indigo-500/70 shrink-0">{log.time}</span>
                        <span className="text-slate-500">{log.msg}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Main Content: Active Call */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Card className="flex-1 bg-white/[0.02] border-white/5 flex flex-col overflow-hidden relative shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
              
              <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-md z-10">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-slate-700'}`} />
                  <div>
                    <CardTitle className="text-sm font-bold text-white uppercase tracking-wider">
                      {isConnected ? 'Active Call Session' : 'Call Standby'}
                    </CardTitle>
                    <p className="text-xs text-slate-500 font-medium">
                      {isConnected ? `Duration: ${formatTime(callDuration)}` : 'Ready to accept customer'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-white/5 border-white/10 text-slate-400">
                    <Volume2 className="w-3 h-3 mr-1.5" />
                    24kHz Audio
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col p-0 overflow-hidden relative">
                {/* Transcription Area */}
                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
                >
                  <AnimatePresence initial={false}>
                    {transcriptions.length === 0 && !isConnected && (
                      <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
                          <Phone className="w-8 h-8 text-slate-600" />
                        </div>
                        <p className="text-sm text-slate-500 max-w-[240px]">
                          Click "Start Call" to begin the AI voice interaction session.
                        </p>
                      </div>
                    )}
                    
                    {transcriptions.map((t, i) => (
                      <motion.div
                        key={t.timestamp + i}
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className={`flex ${t.isModel ? 'justify-start' : 'justify-end'}`}
                      >
                        <div className={`max-w-[85%] p-4 rounded-2xl shadow-lg ${
                          t.isModel 
                            ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-50 rounded-tl-none' 
                            : 'bg-white/5 border border-white/10 text-slate-200 rounded-tr-none'
                        }`}>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className={`text-[10px] font-bold uppercase tracking-widest ${t.isModel ? 'text-indigo-400' : 'text-slate-500'}`}>
                              {t.isModel ? 'Aura (AI)' : 'Customer'}
                            </span>
                            <span className="text-[10px] text-slate-600 font-medium">
                              {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">{t.text}</p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Visualizer / Waveform (Mock) */}
                {isConnected && (
                  <div className="h-16 bg-black/40 border-t border-white/5 flex items-center justify-center gap-1 px-6">
                    {Array.from({ length: 40 }).map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ 
                          height: isRecording ? [8, Math.random() * 32 + 8, 8] : 8 
                        }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 0.5 + Math.random() * 0.5,
                          ease: "easeInOut"
                        }}
                        className="w-1 bg-indigo-500/40 rounded-full"
                      />
                    ))}
                  </div>
                )}

                {/* Controls */}
                <div className="p-6 bg-black/60 backdrop-blur-2xl border-t border-white/5 flex items-center justify-center gap-6 z-10">
                  <Tooltip>
                    <TooltipTrigger 
                      className={cn(
                        buttonVariants({ variant: "outline", size: "icon" }), 
                        "w-12 h-12 rounded-full border-white/10",
                        isRecording ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-500'
                      )}
                    >
                      {isRecording ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                    </TooltipTrigger>
                    <TooltipContent>{isRecording ? 'Mic Active' : 'Mic Muted'}</TooltipContent>
                  </Tooltip>

                  <Button 
                    onClick={handleToggleCall}
                    className={`h-14 px-10 rounded-full font-bold text-base transition-all duration-500 shadow-xl ${
                      isConnected 
                        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-900/20' 
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-900/20'
                    }`}
                  >
                    {isConnected ? (
                      <div className="flex items-center gap-3">
                        <PhoneOff className="w-5 h-5" />
                        <span>End Call</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5" />
                        <span>Start Call</span>
                      </div>
                    )}
                  </Button>

                  <Tooltip>
                    <TooltipTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "w-12 h-12 rounded-full border-white/10 bg-slate-800 text-slate-500")}>
                      <Volume2 className="w-5 h-5" />
                    </TooltipTrigger>
                    <TooltipContent>Volume Control</TooltipContent>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar: Context & Tools */}
          <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
            <Card className="bg-white/[0.02] border-white/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">Suggested Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Reset Password Link', icon: ShieldCheck },
                  { label: 'Billing Statement', icon: History },
                  { label: 'Technical Guide', icon: Info },
                ].map((action, i) => (
                  <Button key={i} variant="ghost" className="w-full justify-between group hover:bg-white/5 text-slate-400 hover:text-white border border-transparent hover:border-white/10 h-11">
                    <div className="flex items-center gap-3">
                      <action.icon className="w-4 h-4 text-indigo-400" />
                      <span className="text-sm font-medium">{action.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white/[0.02] border-white/5 flex-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-500">Knowledge Base</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-200">Common Dashboard Issues</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      If data is not loading, check the API endpoint status and local cache settings.
                    </p>
                  </div>
                  <Separator className="bg-white/5" />
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-200">Nexus Cloud Status</h4>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-xs text-slate-400">All systems operational</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-300">AI Assistance Active</p>
                <p className="text-[10px] text-indigo-300/60">Monitoring call for quality</p>
              </div>
            </div>
          </div>
        </main>

        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.2);
          }
        `}</style>
      </div>
    </TooltipProvider>
  );
}
