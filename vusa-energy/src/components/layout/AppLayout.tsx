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
  MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { auth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import AIAssistant from '@/components/AIAssistant';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Kanban, label: 'Pipeline', path: '/pipeline' },
  { icon: MapIcon, label: 'Map View', path: '/map' },
  { icon: FileText, label: 'Reports', path: '/reports' },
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
          "bg-zinc-900 text-zinc-400 transition-all duration-300 flex flex-col",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center gap-3 text-white">
          <Zap className="h-8 w-8 text-emerald-500" />
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight">VUSA ENERGY</span>}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                location.pathname === item.path 
                  ? "bg-emerald-600 text-white" 
                  : "hover:bg-zinc-800 hover:text-white"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {isSidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800 space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-800 gap-3 px-3"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            {isSidebarOpen && <span>Collapse Sidebar</span>}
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
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Search projects, documents..." 
              className="pl-10 bg-zinc-50 border-zinc-200 focus-visible:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-zinc-500">
              <Bell className="h-5 w-5" />
            </Button>
            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
              {auth.currentUser?.displayName?.[0] || 'U'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>

      {/* AI Assistant FAB */}
      <Button
        onClick={() => setIsAIDrawerOpen(true)}
        className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-2xl bg-emerald-600 hover:bg-emerald-700 text-white"
      >
        <MessageSquare className="h-6 w-6" />
      </Button>

      <AIAssistant open={isAIDrawerOpen} onOpenChange={setIsAIDrawerOpen} />
    </div>
  );
}
