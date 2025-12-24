import { useSendCommand } from "@/hooks/use-commands";
import { ACTIONS, COMMAND_TYPES } from "@shared/schema";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Space } from "lucide-react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export function Keypad() {
  const { mutate: sendCommand } = useSendCommand();

  const handlePress = (action: string) => {
    sendCommand({ type: COMMAND_TYPES.KEY, action });
  };

  return (
    <div className="p-6 flex flex-col gap-6 items-center justify-center relative">
      <div className="bg-gradient-to-t from-background via-transparent to-transparent absolute inset-0 pointer-events-none" />
      
      {/* Arrow Pad */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-[280px] aspect-square">
        {/* Top Row */}
        <div />
        <KeyButton 
          icon={<ArrowUp className="w-8 h-8" />} 
          onClick={() => handlePress(ACTIONS.ARROW_UP)}
          className="rounded-t-2xl rounded-b-lg"
        />
        <div />

        {/* Middle Row */}
        <KeyButton 
          icon={<ArrowLeft className="w-8 h-8" />} 
          onClick={() => handlePress(ACTIONS.ARROW_LEFT)}
          className="rounded-l-2xl rounded-r-lg"
        />
        <KeyButton 
          icon={<div className="w-3 h-3 rounded-full bg-primary/40" />} 
          onClick={() => {}} // Maybe enter key in future?
          className="bg-secondary/30 pointer-events-none"
        />
        <KeyButton 
          icon={<ArrowRight className="w-8 h-8" />} 
          onClick={() => handlePress(ACTIONS.ARROW_RIGHT)}
          className="rounded-r-2xl rounded-l-lg"
        />

        {/* Bottom Row */}
        <div />
        <KeyButton 
          icon={<ArrowDown className="w-8 h-8" />} 
          onClick={() => handlePress(ACTIONS.ARROW_DOWN)}
          className="rounded-b-2xl rounded-t-lg"
        />
        <div />
      </div>

      {/* Space Bar */}
      <KeyButton
        onClick={() => handlePress(ACTIONS.SPACE)}
        className="w-full max-w-[280px] h-16 rounded-2xl flex items-center justify-center gap-2"
        icon={
          <>
            <span className="text-sm font-bold tracking-[0.2em] text-muted-foreground group-active:text-primary transition-colors">SPACE</span>
            <div className="w-12 h-1 bg-muted-foreground/20 rounded-full group-active:bg-primary/50 transition-colors" />
          </>
        }
      />
    </div>
  );
}

interface KeyButtonProps extends HTMLMotionProps<"button"> {
  icon: React.ReactNode;
}

function KeyButton({ icon, className, onClick, ...props }: KeyButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      className={cn(
        "group relative flex items-center justify-center",
        "bg-secondary border border-white/5 shadow-lg shadow-black/20",
        "text-foreground/80 hover:text-white hover:bg-secondary/80",
        "active:bg-primary active:border-primary/50 active:shadow-[0_0_20px_rgba(124,58,237,0.4)] active:text-white",
        "transition-all duration-100 ease-out",
        "overflow-hidden",
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      {icon}
    </motion.button>
  );
}
