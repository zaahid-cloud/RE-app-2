import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Kanban, 
  Map as MapIcon, 
  FileText, 
  Settings, 
  LogOut, 
  Search, 
  Bell, 
  Zap,
  Menu,
  X,
  MessageSquare,
  CheckSquare,
  History,
  Command,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { auth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import AIAssistant from '@/components/AIAssistant';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Kanban, label: 'Pipeline', path: '/pipeline' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: MapIcon, label: 'Map View', path: '/map' },
  { icon: FileText, label: 'Reports', path: '/reports' },
  { icon: History, label: 'Audit Log', path: '/audit-log' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAIDrawerOpen, setIsAIDrawerOpen] = useState(false);

  const handleLogout = () => {
    auth.signOut();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-zinc-900 text-zinc-400 transition-all duration-300 flex flex-col z-30",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center gap-3 text-white">
          <div className="h-8 w-8 bg-emerald-600 rounded-lg flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight">VUSA ENERGY</span>}
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-emerald-600 text-white" 
                    : "hover:bg-zinc-800 hover:text-white"
                )}
              >
                <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-white" : "text-zinc-500")} />
                {isSidebarOpen && <span>{item.label}</span>}
                {isActive && isSidebarOpen && <ChevronRight className="ml-auto h-4 w-4" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800 space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-800 gap-3 px-3"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            {isSidebarOpen && <span>Collapse</span>}
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-800 gap-3 px-3"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            {isSidebarOpen && <span>Sign Out</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-8 shrink-0 z-20">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-emerald-500 transition-colors" />
              <Input 
                placeholder="Search projects, gates..." 
                className="pl-10 bg-zinc-100 border-none focus-visible:ring-1 focus-visible:ring-emerald-500 transition-all"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded border border-zinc-200 bg-white text-[10px] text-zinc-400 font-mono">
                <Command className="h-2.5 w-2.5" /> K
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative text-zinc-500 cursor-pointer")}>
                <Bell className="h-5 w-5" />
                <span className="absolute top-2 right-2 h-2 w-2 bg-rose-500 rounded-full border-2 border-white" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-80 overflow-y-auto">
                  <NotificationItem 
                    title="Permit Expiring" 
                    body="EIA Permit for Kalahari Solar expires in 30 days." 
                    time="2h ago"
                    type="warning"
                  />
                  <NotificationItem 
                    title="Gate Completed" 
                    body="Land Rights for Cape Wind Farm has been marked as completed." 
                    time="5h ago"
                    type="success"
                  />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="justify-center text-emerald-600 font-medium">
                  View all notifications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button 
              onClick={() => setIsAIDrawerOpen(true)}
              className="bg-zinc-900 hover:bg-zinc-800 text-white gap-2 rounded-full px-5"
            >
              <Sparkles className="h-4 w-4 text-emerald-400" />
              AI Assistant
            </Button>
            
            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
              {auth.currentUser?.displayName?.[0] || 'U'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      <AIAssistant open={isAIDrawerOpen} onOpenChange={setIsAIDrawerOpen} />
    </div>
  );
}

function NotificationItem({ title, body, time, type }: { title: string, body: string, time: string, type: 'warning' | 'success' | 'info' }) {
  return (
    <DropdownMenuItem className="p-4 flex flex-col items-start gap-1 cursor-pointer">
      <div className="flex items-center justify-between w-full">
        <span className={cn(
          "font-semibold text-sm",
          type === 'warning' ? "text-amber-600" : type === 'success' ? "text-emerald-600" : "text-blue-600"
        )}>{title}</span>
        <span className="text-[10px] text-zinc-400">{time}</span>
      </div>
      <p className="text-xs text-zinc-500 leading-relaxed">{body}</p>
    </DropdownMenuItem>
  );
}
