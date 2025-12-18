import { jsPDF } from "jspdf";
import "jspdf-autotable";
import type { JiraTicket, AsanaTask } from "@shared/schema";

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

interface GeneratePDFParams {
  title: string;
  platform: "jira" | "asana";
  tickets: JiraTicket[] | AsanaTask[];
  dateRange: { from: string; to: string };
}

function safeString(value: any, fallback: string = ""): string {
  if (value === null || value === undefined) return fallback;
  return String(value);
}

function safeDate(value: any): string {
  try {
    if (!value) return "N/A";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString();
  } catch {
    return "N/A";
  }
}

export function generatePDF(params: GeneratePDFParams): string {
  const { title, platform, tickets, dateRange } = params;
  
  if (!Array.isArray(tickets) || tickets.length === 0) {
    throw new Error("No tickets provided for PDF generation");
  }
  
  const doc = new jsPDF();
  
  const primaryColor: [number, number, number] = [59, 130, 246];
  const textColor: [number, number, number] = [30, 41, 59];
  const mutedColor: [number, number, number] = [100, 116, 139];
  
  try {
    doc.setFontSize(24);
    doc.setTextColor(...primaryColor);
    doc.text("WorkReport", 20, 25);
    
    doc.setFontSize(16);
    doc.setTextColor(...textColor);
    doc.text(safeString(title, "Work Report"), 20, 40);
    
    doc.setFontSize(10);
    doc.setTextColor(...mutedColor);
    doc.text(`Platform: ${platform === "jira" ? "Jira" : "Asana"}`, 20, 50);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 56);
    if (dateRange.from || dateRange.to) {
      const fromDate = safeDate(dateRange.from);
      const toDate = safeDate(dateRange.to);
      doc.text(`Date Range: ${fromDate} - ${toDate}`, 20, 62);
    }
    
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, 68, 190, 68);
    
    doc.setFontSize(14);
    doc.setTextColor(...textColor);
    doc.text("Summary", 20, 80);
    
    doc.setFontSize(10);
    doc.setTextColor(...mutedColor);
    doc.text(`Total Tickets: ${tickets.length}`, 20, 88);
    
    if (platform === "jira") {
      const jiraTickets = tickets as JiraTicket[];
      const statusCounts = jiraTickets.reduce((acc, t) => {
        const status = safeString(t.status, "Unknown");
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      let yPos = 94;
      Object.entries(statusCounts).forEach(([status, count]) => {
        doc.text(`${status}: ${count}`, 30, yPos);
        yPos += 6;
      });
      
      const tableData = jiraTickets.map((t) => {
        const summary = safeString(t.summary, "No summary");
        return [
          safeString(t.key, "N/A"),
          summary.length > 40 ? summary.substring(0, 40) + "..." : summary,
          safeString(t.status, "Unknown"),
          safeString(t.priority, "None"),
          safeString(t.type, "Task"),
          safeDate(t.updated),
        ];
      });
      
      doc.autoTable({
        startY: Math.max(yPos + 10, 110),
        head: [["Key", "Summary", "Status", "Priority", "Type", "Updated"]],
        body: tableData,
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontSize: 9,
          fontStyle: "bold",
        },
        bodyStyles: {
          fontSize: 8,
          textColor: textColor,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 60 },
          2: { cellWidth: 25 },
          3: { cellWidth: 20 },
          4: { cellWidth: 25 },
          5: { cellWidth: 25 },
        },
        margin: { left: 20, right: 20 },
      });
    } else {
      const asanaTasks = tickets as AsanaTask[];
      const completedCount = asanaTasks.filter((t) => Boolean(t.completed)).length;
      const inProgressCount = asanaTasks.length - completedCount;
      
      doc.text(`Completed: ${completedCount}`, 30, 94);
      doc.text(`In Progress: ${inProgressCount}`, 30, 100);
      
      const tableData = asanaTasks.map((t) => {
        const taskName = safeString(t.name, "Untitled Task");
        return [
          taskName.length > 50 ? taskName.substring(0, 50) + "..." : taskName,
          t.completed ? "Completed" : "In Progress",
          t.assignee?.name ? safeString(t.assignee.name) : "Unassigned",
          t.projects && t.projects[0]?.name ? safeString(t.projects[0].name) : "No Project",
          safeDate(t.modified_at),
        ];
      });
      
      doc.autoTable({
        startY: 110,
        head: [["Task Name", "Status", "Assignee", "Project", "Modified"]],
        body: tableData,
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
          fontSize: 9,
          fontStyle: "bold",
        },
        bodyStyles: {
          fontSize: 8,
          textColor: textColor,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { cellWidth: 60 },
          1: { cellWidth: 25 },
          2: { cellWidth: 30 },
          3: { cellWidth: 35 },
          4: { cellWidth: 25 },
        },
        margin: { left: 20, right: 20 },
      });
    }
    
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(...mutedColor);
      doc.text(
        `Page ${i} of ${pageCount} | Generated by WorkReport`,
        105,
        doc.internal.pageSize.height - 10,
        { align: "center" }
      );
    }
    
    const pdfOutput = doc.output("datauristring");
    const base64Part = pdfOutput.split(",")[1];
    if (!base64Part) {
      throw new Error("Failed to generate PDF base64 output");
    }
    return base64Part;
  } catch (error) {
    console.error("PDF generation error:", error);
    throw new Error("Failed to generate PDF document");
  }
}
