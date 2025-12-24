import { useSendCommand } from "@/hooks/use-commands";
import { ACTIONS, COMMAND_TYPES } from "@shared/schema";
import { Volume2, Volume1, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function VolumeControl() {
  const { mutate: sendCommand } = useSendCommand();

  const handleVolume = (action: string) => {
    sendCommand({ type: COMMAND_TYPES.VOLUME, action });
  };

  return (
    <div className="px-8 pb-8 pt-2 w-full max-w-md mx-auto">
      <div className="p-2 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between gap-2 backdrop-blur-md">
        
        <VolumeButton 
          icon={<VolumeX className="w-5 h-5" />} 
          label="Mute"
          onClick={() => handleVolume(ACTIONS.VOLUME_MUTE)}
          variant="destructive"
        />

        <div className="h-8 w-px bg-white/10" />

        <VolumeButton 
          icon={<Volume1 className="w-5 h-5" />} 
          label="Lower"
          onClick={() => handleVolume(ACTIONS.VOLUME_DOWN)}
          className="flex-1"
        />

        <VolumeButton 
          icon={<Volume2 className="w-5 h-5" />} 
          label="Raise"
          onClick={() => handleVolume(ACTIONS.VOLUME_UP)}
          className="flex-1"
        />

      </div>
    </div>
  );
}

function VolumeButton({ icon, onClick, className, variant = "default", label }: any) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "h-12 rounded-xl flex items-center justify-center gap-2 px-4 transition-all duration-200",
        variant === 'destructive' 
          ? "text-red-400 hover:bg-red-500/10 active:bg-red-500/20" 
          : "text-muted-foreground hover:text-white hover:bg-white/5 active:bg-primary/20 active:text-primary",
        className
      )}
    >
      {icon}
      {label && <span className="text-xs font-medium uppercase tracking-wider opacity-70 hidden sm:block">{label}</span>}
    </motion.button>
  );
}
