import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  credits: integer("credits").notNull().default(10),
  jiraConnected: boolean("jira_connected").notNull().default(false),
  asanaConnected: boolean("asana_connected").notNull().default(false),
  jiraApiToken: text("jira_api_token"),
  jiraEmail: text("jira_email"),
  jiraDomain: text("jira_domain"),
  asanaAccessToken: text("asana_access_token"),
});

export const reports = pgTable("reports", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  title: text("title").notNull(),
  platform: text("platform").notNull(),
  ticketCount: integer("ticket_count").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertReportSchema = createInsertSchema(reports).pick({
  userId: true,
  title: true,
  platform: true,
  ticketCount: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;

export interface JiraTicket {
  id: string;
  key: string;
  summary: string;
  status: string;
  priority: string;
  assignee: string | null;
  created: string;
  updated: string;
  project: string;
  type: string;
}

export interface AsanaTask {
  gid: string;
  name: string;
  completed: boolean;
  assignee: { name: string } | null;
  due_on: string | null;
  created_at: string;
  modified_at: string;
  projects: { name: string }[];
  tags: { name: string }[];
}

export interface TicketSearchParams {
  platform: "jira" | "asana";
  query?: string;
  projectId?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
}

export interface GenerateReportParams {
  platform: "jira" | "asana";
  tickets: JiraTicket[] | AsanaTask[];
  title: string;
  dateRange: { from: string; to: string };
}
