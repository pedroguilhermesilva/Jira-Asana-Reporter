import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Loader2, ExternalLink } from "lucide-react";
import { SiJira, SiAsana } from "react-icons/si";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface ConnectionsProps {
  user: User;
}

export default function Connections({ user }: ConnectionsProps) {
  const { toast } = useToast();
  
  const [jiraForm, setJiraForm] = useState({
    email: user.jiraEmail || "",
    domain: user.jiraDomain || "",
    apiToken: "",
  });

  const [asanaForm, setAsanaForm] = useState({
    accessToken: "",
  });

  const connectJiraMutation = useMutation({
    mutationFn: async (data: typeof jiraForm) => {
      return apiRequest("POST", "/api/connections/jira", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Jira Connected",
        description: "Your Jira account has been connected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Jira. Please check your credentials.",
        variant: "destructive",
      });
    },
  });

  const disconnectJiraMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/connections/jira");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      setJiraForm({ email: "", domain: "", apiToken: "" });
      toast({
        title: "Jira Disconnected",
        description: "Your Jira account has been disconnected.",
      });
    },
  });

  const connectAsanaMutation = useMutation({
    mutationFn: async (data: typeof asanaForm) => {
      return apiRequest("POST", "/api/connections/asana", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Asana Connected",
        description: "Your Asana account has been connected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Asana. Please check your access token.",
        variant: "destructive",
      });
    },
  });

  const disconnectAsanaMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/connections/asana");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      setAsanaForm({ accessToken: "" });
      toast({
        title: "Asana Disconnected",
        description: "Your Asana account has been disconnected.",
      });
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold" data-testid="text-connections-title">
          Connections
        </h1>
        <p className="text-muted-foreground">
          Connect your Jira and Asana accounts to generate work reports.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0052CC]/10">
                  <SiJira className="h-5 w-5 text-[#0052CC]" />
                </div>
                <div>
                  <CardTitle className="text-lg">Jira</CardTitle>
                  <CardDescription>Connect your Atlassian Jira account</CardDescription>
                </div>
              </div>
              {user.jiraConnected ? (
                <Badge variant="default" className="bg-chart-2" data-testid="badge-jira-status">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="secondary" data-testid="badge-jira-status">
                  <XCircle className="h-3 w-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!user.jiraConnected ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="jira-email">Email</Label>
                  <Input
                    id="jira-email"
                    type="email"
                    placeholder="your@email.com"
                    value={jiraForm.email}
                    onChange={(e) => setJiraForm({ ...jiraForm, email: e.target.value })}
                    data-testid="input-jira-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jira-domain">Jira Domain</Label>
                  <Input
                    id="jira-domain"
                    placeholder="yourcompany.atlassian.net"
                    value={jiraForm.domain}
                    onChange={(e) => setJiraForm({ ...jiraForm, domain: e.target.value })}
                    data-testid="input-jira-domain"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jira-token">API Token</Label>
                  <Input
                    id="jira-token"
                    type="password"
                    placeholder="Your Jira API token"
                    value={jiraForm.apiToken}
                    onChange={(e) => setJiraForm({ ...jiraForm, apiToken: e.target.value })}
                    data-testid="input-jira-token"
                  />
                  <a
                    href="https://id.atlassian.com/manage-profile/security/api-tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    Get your API token
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <Button
                  className="w-full"
                  onClick={() => connectJiraMutation.mutate(jiraForm)}
                  disabled={connectJiraMutation.isPending || !jiraForm.email || !jiraForm.domain || !jiraForm.apiToken}
                  data-testid="button-connect-jira"
                >
                  {connectJiraMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect Jira"
                  )}
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-md bg-muted">
                  <p className="text-sm text-muted-foreground">Connected as</p>
                  <p className="font-medium">{user.jiraEmail}</p>
                  <p className="text-xs text-muted-foreground font-mono">{user.jiraDomain}</p>
                </div>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => disconnectJiraMutation.mutate()}
                  disabled={disconnectJiraMutation.isPending}
                  data-testid="button-disconnect-jira"
                >
                  {disconnectJiraMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Disconnecting...
                    </>
                  ) : (
                    "Disconnect Jira"
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#F06A6A]/10">
                  <SiAsana className="h-5 w-5 text-[#F06A6A]" />
                </div>
                <div>
                  <CardTitle className="text-lg">Asana</CardTitle>
                  <CardDescription>Connect your Asana account</CardDescription>
                </div>
              </div>
              {user.asanaConnected ? (
                <Badge variant="default" className="bg-chart-2" data-testid="badge-asana-status">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="secondary" data-testid="badge-asana-status">
                  <XCircle className="h-3 w-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!user.asanaConnected ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="asana-token">Personal Access Token</Label>
                  <Input
                    id="asana-token"
                    type="password"
                    placeholder="Your Asana personal access token"
                    value={asanaForm.accessToken}
                    onChange={(e) => setAsanaForm({ accessToken: e.target.value })}
                    data-testid="input-asana-token"
                  />
                  <a
                    href="https://app.asana.com/0/developer-console"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    Get your personal access token
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <Button
                  className="w-full"
                  onClick={() => connectAsanaMutation.mutate(asanaForm)}
                  disabled={connectAsanaMutation.isPending || !asanaForm.accessToken}
                  data-testid="button-connect-asana"
                >
                  {connectAsanaMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect Asana"
                  )}
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-md bg-muted">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-medium">Connected and ready</p>
                </div>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => disconnectAsanaMutation.mutate()}
                  disabled={disconnectAsanaMutation.isPending}
                  data-testid="button-disconnect-asana"
                >
                  {disconnectAsanaMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Disconnecting...
                    </>
                  ) : (
                    "Disconnect Asana"
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
