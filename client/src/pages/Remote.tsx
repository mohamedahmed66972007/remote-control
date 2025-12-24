import { Touchpad } from "@/components/Touchpad";
import { Keypad } from "@/components/Keypad";
import { VolumeControl } from "@/components/VolumeControl";
import { Wifi, Battery, Command } from "lucide-react";
import { motion } from "framer-motion";

export default function Remote() {
  return (
    <div className="min-h-[100dvh] w-full bg-background flex flex-col text-foreground overflow-hidden">
      
      {/* Status Bar */}
      <header className="px-6 py-4 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
            <Command className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">PC Control</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-muted-foreground font-mono uppercase">Connected</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-muted-foreground">
          <Wifi className="w-4 h-4" />
          <Battery className="w-4 h-4" />
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 flex flex-col relative z-10">
        {/* Top Half: Touchpad */}
        <section className="flex-[1.2] min-h-0 flex flex-col">
          <Touchpad />
        </section>

        {/* Divider / Grip */}
        <div className="h-1 w-full flex items-center justify-center opacity-20 my-2">
          <div className="w-16 h-1 rounded-full bg-white/50" />
        </div>

        {/* Bottom Half: Controls */}
        <section className="flex-1 bg-card/30 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.5)] border-t border-white/5 backdrop-blur-sm flex flex-col justify-end pb-safe-bottom">
          <Keypad />
          <VolumeControl />
        </section>
      </main>

      {/* Ambient Background Glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10 mix-blend-screen" />
      <div className="fixed bottom-0 right-0 w-80 h-80 bg-blue-600/10 blur-[100px] rounded-full pointer-events-none -z-10 mix-blend-screen" />
    </div>
  );
}
