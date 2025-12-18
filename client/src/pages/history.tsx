import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar } from "lucide-react";
import { SiJira, SiAsana } from "react-icons/si";
import type { Report } from "@shared/schema";
import { format } from "date-fns";

interface HistoryProps {
  reports: Report[];
}

export default function History({ reports }: HistoryProps) {
  const groupedReports = reports.reduce((acc, report) => {
    const date = format(new Date(report.createdAt), "yyyy-MM-dd");
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(report);
    return acc;
  }, {} as Record<string, Report[]>);

  const sortedDates = Object.keys(groupedReports).sort((a, b) => b.localeCompare(a));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold" data-testid="text-history-title">
          Report History
        </h1>
        <p className="text-muted-foreground">
          View all your previously generated reports.
        </p>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium mb-2">No Reports Yet</h3>
            <p className="text-muted-foreground max-w-md">
              You haven't generated any reports yet. Connect your Jira or Asana account and generate your first report.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {sortedDates.map((date) => (
            <div key={date} className="space-y-4">
              <div className="flex items-center gap-2 sticky top-0 bg-background py-2 z-50">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  {format(new Date(date), "MMMM dd, yyyy")}
                </h2>
                <Badge variant="secondary" size="sm">
                  {groupedReports[date].length} {groupedReports[date].length === 1 ? "report" : "reports"}
                </Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {groupedReports[date].map((report) => (
                  <Card key={report.id} className="hover-elevate" data-testid={`report-card-${report.id}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {report.platform === "jira" ? (
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0052CC]/10">
                              <SiJira className="h-4 w-4 text-[#0052CC]" />
                            </div>
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#F06A6A]/10">
                              <SiAsana className="h-4 w-4 text-[#F06A6A]" />
                            </div>
                          )}
                          <div>
                            <CardTitle className="text-base font-medium line-clamp-1">
                              {report.title}
                            </CardTitle>
                            <CardDescription className="text-xs font-mono">
                              {format(new Date(report.createdAt), "HH:mm")}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">
                          {report.ticketCount} {report.ticketCount === 1 ? "ticket" : "tickets"}
                        </Badge>
                        <Badge variant="secondary" size="sm">
                          {report.platform === "jira" ? "Jira" : "Asana"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
