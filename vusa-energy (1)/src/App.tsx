import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/useFirebase';
import AppLayout from '@/components/layout/AppLayout';
import Dashboard from '@/components/Dashboard';
import Pipeline from '@/components/Pipeline';
import ProjectDetail from '@/components/ProjectDetail';
import MapView from '@/components/MapView';
import Reports from '@/components/Reports';
import Tasks from '@/components/Tasks';
import AuditLog from '@/components/AuditLog';
import Login from '@/components/Login';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return <>{children}</>;
}

export default function App() {
  return (
    <TooltipProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/pipeline" element={<Pipeline />} />
                    <Route path="/tasks" element={<Tasks />} />
                    <Route path="/projects/:projectId" element={<ProjectDetail />} />
                    <Route path="/map" element={<MapView />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/audit-log" element={<AuditLog />} />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </AppLayout>
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
      <Toaster />
    </TooltipProvider>
  );
}
