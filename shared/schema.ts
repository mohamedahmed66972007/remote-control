import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const commands = pgTable("commands", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'gesture', 'key', 'volume'
  action: text("action").notNull(), // specific action name
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCommandSchema = createInsertSchema(commands).omit({ 
  id: true, 
  createdAt: true 
});

export type Command = typeof commands.$inferSelect;
export type InsertCommand = z.infer<typeof insertCommandSchema>;

export const COMMAND_TYPES = {
  GESTURE: 'gesture',
  KEY: 'key',
  VOLUME: 'volume'
} as const;

export const ACTIONS = {
  // Gestures
  SWIPE_LEFT: 'swipe_left',   // Switch to Desktop 2
  SWIPE_RIGHT: 'swipe_right', // Switch to Desktop 1
  SWIPE_UP: 'swipe_up',       // Show Windows
  SWIPE_DOWN: 'swipe_down',   // Show Desktop
  
  // Keys
  ARROW_UP: 'arrow_up',
  ARROW_DOWN: 'arrow_down',
  ARROW_LEFT: 'arrow_left',
  ARROW_RIGHT: 'arrow_right',
  SPACE: 'space',
  
  // Volume
  VOLUME_UP: 'volume_up',
  VOLUME_DOWN: 'volume_down',
  VOLUME_MUTE: 'volume_mute'
} as const;
