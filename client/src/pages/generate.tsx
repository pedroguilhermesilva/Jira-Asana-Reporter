import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Search, FileText, Download, Loader2, AlertCircle, Zap, Calendar } from "lucide-react";
import { SiJira, SiAsana } from "react-icons/si";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, JiraTicket, AsanaTask } from "@shared/schema";
import { format } from "date-fns";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface GenerateProps {
  user: User;
}

export default function Generate({ user }: GenerateProps) {
  const { toast } = useToast();
  const [platform, setPlatform] = useState<"jira" | "asana">("jira");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [selectedTickets, setSelectedTickets] = useState<Set<string>>(new Set());
  const [reportTitle, setReportTitle] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const searchMutation = useMutation({
    mutationFn: async () => {
      const params = new URLSearchParams();
      params.set("platform", platform);
      if (searchQuery) params.set("query", searchQuery);
      if (dateFrom) params.set("dateFrom", dateFrom.toISOString());
      if (dateTo) params.set("dateTo", dateTo.toISOString());
      
      const response = await fetch(`/api/tickets/search?${params.toString()}`);
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
    onSuccess: () => {
      setHasSearched(true);
      setSelectedTickets(new Set());
    },
    onError: () => {
      toast({
        title: "Search Failed",
        description: "Failed to search tickets. Please check your connection.",
        variant: "destructive",
      });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const ticketsData = platform === "jira" 
        ? (searchMutation.data as JiraTicket[]).filter(t => selectedTickets.has(t.id))
        : (searchMutation.data as AsanaTask[]).filter(t => selectedTickets.has(t.gid));
      
      const response = await apiRequest("POST", "/api/reports/generate", {
        platform,
        tickets: ticketsData,
        title: reportTitle || `Work Report - ${format(new Date(), "MMM dd, yyyy")}`,
        dateRange: {
          from: dateFrom?.toISOString() || "",
          to: dateTo?.toISOString() || "",
        },
      });
      return response;
    },
    onSuccess: async (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      
      const blob = new Blob([Uint8Array.from(atob(data.pdf), c => c.charCodeAt(0))], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reportTitle || "work-report"}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Report Generated",
        description: "Your PDF report has been downloaded successfully.",
      });
      
      setSelectedTickets(new Set());
      setReportTitle("");
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const tickets = searchMutation.data || [];
  const isJira = platform === "jira";
  const isConnected = isJira ? user.jiraConnected : user.asanaConnected;

  const toggleTicket = (id: string) => {
    const newSelected = new Set(selectedTickets);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedTickets(newSelected);
  };

  const selectAll = () => {
    if (isJira) {
      setSelectedTickets(new Set((tickets as JiraTicket[]).map(t => t.id)));
    } else {
      setSelectedTickets(new Set((tickets as AsanaTask[]).map(t => t.gid)));
    }
  };

  const deselectAll = () => {
    setSelectedTickets(new Set());
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold" data-testid="text-generate-title">
          Generate Report
        </h1>
        <p className="text-muted-foreground">
          Search for tickets and generate a professional PDF report.
        </p>
      </div>

      <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
        <Zap className="h-5 w-5 text-chart-4" />
        <div className="flex-1">
          <p className="font-medium">Credits Available: {user.credits}</p>
          <p className="text-sm text-muted-foreground">Each report generation costs 1 credit</p>
        </div>
        {user.credits < 1 && (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            No credits
          </Badge>
        )}
      </div>

      <Tabs value={platform} onValueChange={(v) => setPlatform(v as "jira" | "asana")}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="jira" className="flex items-center gap-2" data-testid="tab-jira">
            <SiJira className="h-4 w-4" />
            Jira
          </TabsTrigger>
          <TabsTrigger value="asana" className="flex items-center gap-2" data-testid="tab-asana">
            <SiAsana className="h-4 w-4" />
            Asana
          </TabsTrigger>
        </TabsList>

        <TabsContent value="jira" className="space-y-4 mt-4">
          {!user.jiraConnected ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <SiJira className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Jira Not Connected</h3>
                <p className="text-muted-foreground mb-4">
                  Connect your Jira account to search and generate reports from your tickets.
                </p>
                <Button asChild>
                  <a href="/connections" data-testid="link-connect-jira">Connect Jira</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <SearchAndResults />
          )}
        </TabsContent>

        <TabsContent value="asana" className="space-y-4 mt-4">
          {!user.asanaConnected ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <SiAsana className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Asana Not Connected</h3>
                <p className="text-muted-foreground mb-4">
                  Connect your Asana account to search and generate reports from your tasks.
                </p>
                <Button asChild>
                  <a href="/connections" data-testid="link-connect-asana">Connect Asana</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <SearchAndResults />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );

  function SearchAndResults() {
    return (
      <>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Search Tickets</CardTitle>
            <CardDescription>
              Filter tickets by query and date range
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="search-query">Search Query</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search-query"
                    placeholder="Search by keyword, project, or assignee..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-query"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>From Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-date-from"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {dateFrom ? format(dateFrom, "MMM dd, yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={dateFrom}
                      onSelect={setDateFrom}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>To Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-date-to"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {dateTo ? format(dateTo, "MMM dd, yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={dateTo}
                      onSelect={setDateTo}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <Button
              onClick={() => searchMutation.mutate()}
              disabled={searchMutation.isPending || !isConnected}
              data-testid="button-search"
            >
              {searchMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search Tickets
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {hasSearched && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle className="text-lg">Search Results</CardTitle>
                  <CardDescription>
                    {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} found
                  </CardDescription>
                </div>
                {tickets.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={selectAll} data-testid="button-select-all">
                      Select All
                    </Button>
                    <Button variant="outline" size="sm" onClick={deselectAll} data-testid="button-deselect-all">
                      Deselect All
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {tickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Search className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Tickets Found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your search query or date range.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {isJira ? (
                    (tickets as JiraTicket[]).map((ticket) => (
                      <div
                        key={ticket.id}
                        className="flex items-center gap-3 p-3 rounded-md bg-muted hover-elevate cursor-pointer"
                        onClick={() => toggleTicket(ticket.id)}
                        data-testid={`ticket-item-${ticket.id}`}
                      >
                        <Checkbox
                          checked={selectedTickets.has(ticket.id)}
                          onCheckedChange={() => toggleTicket(ticket.id)}
                          data-testid={`checkbox-ticket-${ticket.id}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" size="sm" className="font-mono">
                              {ticket.key}
                            </Badge>
                            <span className="font-medium text-sm truncate">{ticket.summary}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                            <span>{ticket.project}</span>
                            <span className="text-border">|</span>
                            <span>{ticket.status}</span>
                            <span className="text-border">|</span>
                            <span className="font-mono">{new Date(ticket.updated).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Badge variant="secondary" size="sm">
                          {ticket.type}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    (tickets as AsanaTask[]).map((task) => (
                      <div
                        key={task.gid}
                        className="flex items-center gap-3 p-3 rounded-md bg-muted hover-elevate cursor-pointer"
                        onClick={() => toggleTicket(task.gid)}
                        data-testid={`ticket-item-${task.gid}`}
                      >
                        <Checkbox
                          checked={selectedTickets.has(task.gid)}
                          onCheckedChange={() => toggleTicket(task.gid)}
                          data-testid={`checkbox-ticket-${task.gid}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm truncate">{task.name}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
                            {task.projects[0] && <span>{task.projects[0].name}</span>}
                            {task.assignee && (
                              <>
                                <span className="text-border">|</span>
                                <span>{task.assignee.name}</span>
                              </>
                            )}
                            <span className="text-border">|</span>
                            <span className="font-mono">{new Date(task.modified_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Badge variant={task.completed ? "default" : "secondary"} size="sm">
                          {task.completed ? "Done" : "In Progress"}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {selectedTickets.size > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Generate Report</CardTitle>
              <CardDescription>
                {selectedTickets.size} {selectedTickets.size === 1 ? "ticket" : "tickets"} selected
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="report-title">Report Title</Label>
                <Input
                  id="report-title"
                  placeholder={`Work Report - ${format(new Date(), "MMM dd, yyyy")}`}
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  data-testid="input-report-title"
                />
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <Button
                  onClick={() => generateMutation.mutate()}
                  disabled={generateMutation.isPending || user.credits < 1}
                  data-testid="button-generate-pdf"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Generate & Download PDF
                    </>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground">
                  This will use 1 credit
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </>
    );
  }
}
