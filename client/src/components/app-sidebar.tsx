import { Link, useLocation } from "wouter";
import { FileText, Settings, Zap, LayoutDashboard, History } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Generate Report",
    url: "/generate",
    icon: FileText,
  },
  {
    title: "History",
    url: "/history",
    icon: History,
  },
  {
    title: "Connections",
    url: "/connections",
    icon: Settings,
  },
];

interface AppSidebarProps {
  credits: number;
}

export function AppSidebar({ credits }: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <FileText className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">WorkReport</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                  >
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="flex items-center justify-between rounded-md bg-muted p-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-chart-4" />
            <span className="text-sm font-medium">Credits</span>
          </div>
          <Badge variant="secondary" data-testid="badge-credits">
            {credits}
          </Badge>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
