import { type User, type InsertUser, type Report, type InsertReport } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getReports(userId: string): Promise<Report[]>;
  createReport(report: InsertReport): Promise<Report>;
  
  deductCredit(userId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private reports: Map<string, Report>;

  constructor() {
    this.users = new Map();
    this.reports = new Map();
    
    const defaultUser: User = {
      id: "default-user",
      username: "demo",
      password: "demo123",
      credits: 10,
      jiraConnected: false,
      asanaConnected: false,
      jiraApiToken: null,
      jiraEmail: null,
      jiraDomain: null,
      asanaAccessToken: null,
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      credits: 10,
      jiraConnected: false,
      asanaConnected: false,
      jiraApiToken: null,
      jiraEmail: null,
      jiraDomain: null,
      asanaAccessToken: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getReports(userId: string): Promise<Report[]> {
    return Array.from(this.reports.values())
      .filter((report) => report.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = randomUUID();
    const report: Report = {
      ...insertReport,
      id,
      createdAt: new Date(),
    };
    this.reports.set(id, report);
    return report;
  }

  async deductCredit(userId: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user || user.credits < 1) return false;
    
    user.credits -= 1;
    this.users.set(userId, user);
    return true;
  }
}

export const storage = new MemStorage();
