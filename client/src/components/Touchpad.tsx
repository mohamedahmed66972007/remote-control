import { useState, useRef } from "react";
import { useDrag } from "@use-gesture/react";
import { motion, AnimatePresence } from "framer-motion";
import { useSendCommand } from "@/hooks/use-commands";
import { ACTIONS, COMMAND_TYPES } from "@shared/schema";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

export function Touchpad() {
  const { mutate: sendCommand } = useSendCommand();
  const [activeDirection, setActiveDirection] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const bind = useDrag(({ movement: [mx, my], velocity: [vx, vy], direction: [dx, dy], active, cancel }) => {
    // Only trigger if swipe is fast enough or long enough
    const SWIPE_THRESHOLD = 50;
    const VELOCITY_THRESHOLD = 0.5;

    if (!active) {
      const absMx = Math.abs(mx);
      const absMy = Math.abs(my);

      if (absMx > absMy) {
        // Horizontal Swipe
        if (absMx > SWIPE_THRESHOLD || Math.abs(vx) > VELOCITY_THRESHOLD) {
          if (mx > 0) {
            triggerAction(ACTIONS.SWIPE_RIGHT, "Desktop 1");
          } else {
            triggerAction(ACTIONS.SWIPE_LEFT, "Desktop 2");
          }
        }
      } else {
        // Vertical Swipe
        if (absMy > SWIPE_THRESHOLD || Math.abs(vy) > VELOCITY_THRESHOLD) {
          if (my > 0) {
            triggerAction(ACTIONS.SWIPE_DOWN, "Show Desktop");
          } else {
            triggerAction(ACTIONS.SWIPE_UP, "Show Windows");
          }
        }
      }
      setActiveDirection(null);
    } else {
      // Feedback during drag
      if (Math.abs(mx) > Math.abs(my)) {
        setActiveDirection(mx > 0 ? "right" : "left");
      } else {
        setActiveDirection(my > 0 ? "down" : "up");
      }
    }
  }, { 
    threshold: 10,
    filterTaps: true 
  });

  const triggerAction = (action: string, label: string) => {
    sendCommand({ type: COMMAND_TYPES.GESTURE, action });
    // Stronger haptic for success
    if (navigator.vibrate) navigator.vibrate(20);
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      <div className="px-6 py-4 flex items-center justify-between text-muted-foreground/50">
        <span className="text-xs font-mono tracking-widest uppercase">Touch Surface</span>
        <Monitor className="w-4 h-4" />
      </div>

      <div 
        ref={containerRef}
        {...bind()}
        className={cn(
          "flex-1 m-4 mt-0 rounded-3xl glass-panel relative overflow-hidden touch-action-none cursor-grab active:cursor-grabbing transition-colors duration-300",
          activeDirection ? "bg-primary/5 border-primary/30" : "bg-card/30"
        )}
      >
        {/* Dynamic Background Grid */}
        <div className="absolute inset-0 opacity-10" 
             style={{ 
               backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
               backgroundSize: '24px 24px' 
             }} 
        />

        {/* Center Feedback Icon */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <AnimatePresence>
            {activeDirection === 'up' && (
              <GestureIcon icon={ChevronUp} label="Windows" key="up" />
            )}
            {activeDirection === 'down' && (
              <GestureIcon icon={ChevronDown} label="Desktop" key="down" />
            )}
            {activeDirection === 'left' && (
              <GestureIcon icon={ChevronLeft} label="Next Desktop" key="left" />
            )}
            {activeDirection === 'right' && (
              <GestureIcon icon={ChevronRight} label="Prev Desktop" key="right" />
            )}
            {!activeDirection && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="w-2 h-2 rounded-full bg-primary/20"
              />
            )}
          </AnimatePresence>
        </div>

        {/* Guide Hints */}
        <div className="absolute inset-x-0 top-4 flex justify-center opacity-20 pointer-events-none">
          <ChevronUp className="w-6 h-6 animate-pulse" />
        </div>
        <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-20 pointer-events-none">
          <ChevronDown className="w-6 h-6 animate-pulse" />
        </div>
        <div className="absolute inset-y-0 left-4 flex items-center opacity-20 pointer-events-none">
          <ChevronLeft className="w-6 h-6 animate-pulse" />
        </div>
        <div className="absolute inset-y-0 right-4 flex items-center opacity-20 pointer-events-none">
          <ChevronRight className="w-6 h-6 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function GestureIcon({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.5, opacity: 0 }}
      className="flex flex-col items-center gap-2"
    >
      <div className="p-4 rounded-full bg-primary/20 text-primary shadow-[0_0_30px_rgba(124,58,237,0.3)]">
        <Icon className="w-12 h-12" />
      </div>
      <span className="text-sm font-medium tracking-wide text-primary/80 uppercase">{label}</span>
    </motion.div>
  );
}
