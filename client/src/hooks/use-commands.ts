import { useMutation } from "@tanstack/react-query";
import { api, type InsertCommand } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useSendCommand() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (command: InsertCommand) => {
      // Optimistic Haptic Feedback
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(10); 
      }

      const res = await fetch(api.commands.execute.path, {
        method: api.commands.execute.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to execute command");
      }

      return res.json();
    },
    onError: (error) => {
      console.error("Command execution failed:", error);
      toast({
        title: "Connection Error",
        description: "Failed to send command to PC",
        variant: "destructive",
      });
      // Error haptic
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([50, 50, 50]);
      }
    },
  });
}
