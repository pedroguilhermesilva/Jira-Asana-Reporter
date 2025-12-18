import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generatePDF } from "./pdf-generator";
import type { JiraTicket, AsanaTask } from "@shared/schema";
import { z } from "zod";

const DEFAULT_USER_ID = "default-user";

const jiraConnectionSchema = z.object({
  email: z.string().email(),
  domain: z.string().min(1),
  apiToken: z.string().min(1),
});

const asanaConnectionSchema = z.object({
  accessToken: z.string().min(1),
});

const jiraTicketSchema = z.object({
  id: z.string(),
  key: z.string(),
  summary: z.string(),
  status: z.string(),
  priority: z.string(),
  assignee: z.string().nullable(),
  created: z.string(),
  updated: z.string(),
  project: z.string(),
  type: z.string(),
});

const asanaTaskSchema = z.object({
  gid: z.string(),
  name: z.string(),
  completed: z.boolean(),
  assignee: z.object({ name: z.string() }).nullable(),
  due_on: z.string().nullable(),
  created_at: z.string(),
  modified_at: z.string(),
  projects: z.array(z.object({ name: z.string() })),
  tags: z.array(z.object({ name: z.string() })),
});

const generateReportSchema = z.object({
  platform: z.enum(["jira", "asana"]),
  tickets: z.array(z.union([jiraTicketSchema, asanaTaskSchema])).min(1, "At least one ticket required"),
  title: z.string().min(1),
  dateRange: z.object({
    from: z.string(),
    to: z.string(),
  }),
});

async function fetchJiraTickets(
  email: string,
  domain: string,
  apiToken: string,
  query?: string,
  dateFrom?: string,
  dateTo?: string
): Promise<JiraTicket[]> {
  try {
    let jql = "ORDER BY updated DESC";
    const conditions: string[] = [];
    
    if (query) {
      conditions.push(`(summary ~ "${query}" OR description ~ "${query}")`);
    }
    if (dateFrom) {
      conditions.push(`updated >= "${new Date(dateFrom).toISOString().split('T')[0]}"`);
    }
    if (dateTo) {
      conditions.push(`updated <= "${new Date(dateTo).toISOString().split('T')[0]}"`);
    }
    
    if (conditions.length > 0) {
      jql = conditions.join(" AND ") + " " + jql;
    }
    
    const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");
    const response = await fetch(
      `https://${domain}/rest/api/3/search?jql=${encodeURIComponent(jql)}&maxResults=50`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
          Accept: "application/json",
        },
      }
    );
    
    if (!response.ok) {
      throw new Error(`Jira API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return (data.issues || []).map((issue: any) => ({
      id: String(issue.id || ""),
      key: String(issue.key || ""),
      summary: String(issue.fields?.summary || ""),
      status: String(issue.fields?.status?.name || "Unknown"),
      priority: String(issue.fields?.priority?.name || "None"),
      assignee: issue.fields?.assignee?.displayName ? String(issue.fields.assignee.displayName) : null,
      created: String(issue.fields?.created || new Date().toISOString()),
      updated: String(issue.fields?.updated || new Date().toISOString()),
      project: String(issue.fields?.project?.name || "Unknown"),
      type: String(issue.fields?.issuetype?.name || "Task"),
    }));
  } catch (error) {
    console.error("Jira fetch error:", error);
    throw error;
  }
}

async function fetchAsanaTasks(
  accessToken: string,
  query?: string,
  dateFrom?: string,
  dateTo?: string
): Promise<AsanaTask[]> {
  try {
    const meResponse = await fetch("https://app.asana.com/api/1.0/users/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    if (!meResponse.ok) {
      throw new Error(`Asana API error: ${meResponse.status}`);
    }
    
    const meData = await meResponse.json();
    const workspaces = meData.data?.workspaces;
    
    if (!workspaces || workspaces.length === 0) {
      return [];
    }
    
    const workspaceGid = workspaces[0].gid;
    
    let url = `https://app.asana.com/api/1.0/workspaces/${workspaceGid}/tasks/search?opt_fields=name,completed,assignee.name,due_on,created_at,modified_at,projects.name,tags.name&limit=50`;
    
    if (query) {
      url += `&text=${encodeURIComponent(query)}`;
    }
    if (dateFrom) {
      url += `&modified_at.after=${new Date(dateFrom).toISOString()}`;
    }
    if (dateTo) {
      url += `&modified_at.before=${new Date(dateTo).toISOString()}`;
    }
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`Asana API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return (data.data || []).map((task: any) => ({
      gid: String(task.gid || ""),
      name: String(task.name || ""),
      completed: Boolean(task.completed),
      assignee: task.assignee?.name ? { name: String(task.assignee.name) } : null,
      due_on: task.due_on ? String(task.due_on) : null,
      created_at: String(task.created_at || new Date().toISOString()),
      modified_at: String(task.modified_at || new Date().toISOString()),
      projects: (task.projects || []).map((p: any) => ({ name: String(p.name || "") })),
      tags: (task.tags || []).map((t: any) => ({ name: String(t.name || "") })),
    }));
  } catch (error) {
    console.error("Asana fetch error:", error);
    throw error;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUser(DEFAULT_USER_ID);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, jiraApiToken, asanaAccessToken, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/reports", async (req, res) => {
    try {
      const reports = await storage.getReports(DEFAULT_USER_ID);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.post("/api/connections/jira", async (req, res) => {
    try {
      const parseResult = jiraConnectionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid request data", details: parseResult.error.errors });
      }
      
      const { email, domain, apiToken } = parseResult.data;
      
      const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");
      const testResponse = await fetch(`https://${domain}/rest/api/3/myself`, {
        headers: {
          Authorization: `Basic ${auth}`,
          Accept: "application/json",
        },
      });
      
      if (!testResponse.ok) {
        return res.status(401).json({ error: "Invalid Jira credentials" });
      }
      
      const updatedUser = await storage.updateUser(DEFAULT_USER_ID, {
        jiraConnected: true,
        jiraEmail: email,
        jiraDomain: domain,
        jiraApiToken: apiToken,
      });
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update user" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Jira connection error:", error);
      res.status(500).json({ error: "Failed to connect to Jira" });
    }
  });

  app.delete("/api/connections/jira", async (req, res) => {
    try {
      const updatedUser = await storage.updateUser(DEFAULT_USER_ID, {
        jiraConnected: false,
        jiraEmail: null,
        jiraDomain: null,
        jiraApiToken: null,
      });
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update user" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to disconnect Jira" });
    }
  });

  app.post("/api/connections/asana", async (req, res) => {
    try {
      const parseResult = asanaConnectionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid request data", details: parseResult.error.errors });
      }
      
      const { accessToken } = parseResult.data;
      
      const testResponse = await fetch("https://app.asana.com/api/1.0/users/me", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      
      if (!testResponse.ok) {
        return res.status(401).json({ error: "Invalid Asana access token" });
      }
      
      const updatedUser = await storage.updateUser(DEFAULT_USER_ID, {
        asanaConnected: true,
        asanaAccessToken: accessToken,
      });
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update user" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Asana connection error:", error);
      res.status(500).json({ error: "Failed to connect to Asana" });
    }
  });

  app.delete("/api/connections/asana", async (req, res) => {
    try {
      const updatedUser = await storage.updateUser(DEFAULT_USER_ID, {
        asanaConnected: false,
        asanaAccessToken: null,
      });
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update user" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to disconnect Asana" });
    }
  });

  app.get("/api/tickets/search", async (req, res) => {
    try {
      const { platform, query, dateFrom, dateTo } = req.query;
      const user = await storage.getUser(DEFAULT_USER_ID);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (platform === "jira") {
        if (!user.jiraConnected || !user.jiraEmail || !user.jiraDomain || !user.jiraApiToken) {
          return res.status(400).json({ error: "Jira not connected" });
        }
        
        const tickets = await fetchJiraTickets(
          user.jiraEmail,
          user.jiraDomain,
          user.jiraApiToken,
          query as string,
          dateFrom as string,
          dateTo as string
        );
        res.json(tickets);
      } else if (platform === "asana") {
        if (!user.asanaConnected || !user.asanaAccessToken) {
          return res.status(400).json({ error: "Asana not connected" });
        }
        
        const tasks = await fetchAsanaTasks(
          user.asanaAccessToken,
          query as string,
          dateFrom as string,
          dateTo as string
        );
        res.json(tasks);
      } else {
        res.status(400).json({ error: "Invalid platform" });
      }
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Failed to search tickets" });
    }
  });

  app.post("/api/reports/generate", async (req, res) => {
    try {
      const parseResult = generateReportSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: parseResult.error.errors.map(e => e.message).join(", ")
        });
      }
      
      const { platform, tickets, title, dateRange } = parseResult.data;
      const user = await storage.getUser(DEFAULT_USER_ID);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (user.credits < 1) {
        return res.status(400).json({ error: "Insufficient credits" });
      }
      
      let pdfBase64: string;
      try {
        if (platform === "jira") {
          const jiraTickets = tickets as JiraTicket[];
          pdfBase64 = generatePDF({
            title,
            platform,
            tickets: jiraTickets,
            dateRange,
          });
        } else {
          const asanaTasks = tickets as AsanaTask[];
          pdfBase64 = generatePDF({
            title,
            platform,
            tickets: asanaTasks,
            dateRange,
          });
        }
      } catch (pdfError) {
        console.error("PDF generation error:", pdfError);
        return res.status(500).json({ error: "Failed to generate PDF" });
      }
      
      const creditDeducted = await storage.deductCredit(DEFAULT_USER_ID);
      if (!creditDeducted) {
        return res.status(400).json({ error: "Failed to deduct credit" });
      }
      
      await storage.createReport({
        userId: DEFAULT_USER_ID,
        title,
        platform,
        ticketCount: tickets.length,
      });
      
      res.json({ pdf: pdfBase64 });
    } catch (error) {
      console.error("Generate error:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  return httpServer;
}
