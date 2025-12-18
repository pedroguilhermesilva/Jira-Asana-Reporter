import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Zap, Link2, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { SiJira, SiAsana } from "react-icons/si";
import type { User, Report } from "@shared/schema";

interface DashboardProps {
  user: User;
  reports: Report[];
}

export default function Dashboard({ user, reports }: DashboardProps) {
  const recentReports = reports.slice(0, 5);
  const totalReports = reports.length;
  const jiraReports = reports.filter(r => r.platform === "jira").length;
  const asanaReports = reports.filter(r => r.platform === "asana").length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold" data-testid="text-dashboard-title">
          Welcome back
        </h1>
        <p className="text-muted-foreground">
          Generate professional work reports from your Jira and Asana tickets.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Credits Available
            </CardTitle>
            <Zap className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-credits-count">
              {user.credits}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              1 credit = 1 report
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Total Reports
            </CardTitle>
            <FileText className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-total-reports">
              {totalReports}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All time generated
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Jira Reports
            </CardTitle>
            <SiJira className="h-4 w-4 text-[#0052CC]" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-jira-reports">
              {jiraReports}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From Jira tickets
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Asana Reports
            </CardTitle>
            <SiAsana className="h-4 w-4 text-[#F06A6A]" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid="text-asana-reports">
              {asanaReports}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From Asana tasks
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg font-medium">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/generate">
              <Button className="w-full justify-between" data-testid="button-generate-report">
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Generate New Report
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/connections">
              <Button variant="outline" className="w-full justify-between" data-testid="button-manage-connections">
                <span className="flex items-center gap-2">
                  <Link2 className="h-4 w-4" />
                  Manage Connections
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg font-medium">Connection Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-md bg-muted">
              <div className="flex items-center gap-3">
                <SiJira className="h-5 w-5 text-[#0052CC]" />
                <span className="font-medium">Jira</span>
              </div>
              {user.jiraConnected ? (
                <Badge variant="default" className="bg-chart-2" data-testid="badge-jira-connected">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="secondary" data-testid="badge-jira-disconnected">
                  <Clock className="h-3 w-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between p-3 rounded-md bg-muted">
              <div className="flex items-center gap-3">
                <SiAsana className="h-5 w-5 text-[#F06A6A]" />
                <span className="font-medium">Asana</span>
              </div>
              {user.asanaConnected ? (
                <Badge variant="default" className="bg-chart-2" data-testid="badge-asana-connected">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="secondary" data-testid="badge-asana-disconnected">
                  <Clock className="h-3 w-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {recentReports.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg font-medium">Recent Reports</CardTitle>
            <Link href="/history">
              <Button variant="ghost" size="sm" data-testid="button-view-all-reports">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentReports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-3 rounded-md bg-muted"
                  data-testid={`report-item-${report.id}`}
                >
                  <div className="flex items-center gap-3">
                    {report.platform === "jira" ? (
                      <SiJira className="h-4 w-4 text-[#0052CC]" />
                    ) : (
                      <SiAsana className="h-4 w-4 text-[#F06A6A]" />
                    )}
                    <div>
                      <p className="font-medium text-sm">{report.title}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" size="sm">
                    {report.ticketCount} tickets
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
