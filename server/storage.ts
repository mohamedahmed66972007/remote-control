import { type Command, type InsertCommand } from "@shared/schema";

export interface IStorage {
  // We don't really need to store commands for a remote, but we'll implement the interface
  logCommand(command: InsertCommand): Promise<void>;
}

export class MemStorage implements IStorage {
  private commands: Command[];

  constructor() {
    this.commands = [];
  }

  async logCommand(command: InsertCommand): Promise<void> {
    const id = this.commands.length + 1;
    // Log to console to simulate action in cloud environment
    console.log(`[Remote Control] Executing: ${command.type} -> ${command.action}`);
  }
}

export const storage = new MemStorage();
