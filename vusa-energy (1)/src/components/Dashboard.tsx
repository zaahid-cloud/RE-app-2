import React from 'react';
import { useProjects } from '@/hooks/useFirebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';
import { Zap, Battery, Wind, Sun, AlertTriangle, TrendingUp, Database, FileText, Clock, Activity, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1'];

export default function Dashboard() {
  const { projects, loading } = useProjects();

  const seedData = async () => {
    const sampleProjects = [
      { name: 'Kalahari Solar Park', capacityMW: 150, technology: 'Solar', country: 'South Africa', currentPhase: 'Construction', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -28.4793, lng: 24.6727 } },
      { name: 'Cape Wind Farm', capacityMW: 200, technology: 'Wind', country: 'South Africa', currentPhase: 'Permitting', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -33.9249, lng: 18.4241 } },
      { name: 'Nairobi BESS', capacityMW: 50, technology: 'BESS', country: 'Kenya', currentPhase: 'Grid', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -1.2921, lng: 36.8219 } },
      { name: 'Lagos Hybrid', capacityMW: 100, technology: 'Hybrid', country: 'Nigeria', currentPhase: 'Prospecting', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: 6.5244, lng: 3.3792 } },
      { name: 'Zambezi Hydro', capacityMW: 300, technology: 'Wind', country: 'Zambia', currentPhase: 'Land rights', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -15.7667, lng: 27.8333 } },
      { name: 'Okavango Solar', capacityMW: 80, technology: 'Solar', country: 'Botswana', currentPhase: 'Resource', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -19.9833, lng: 23.4167 } },
      { name: 'Limpopo Solar', capacityMW: 120, technology: 'Solar', country: 'South Africa', currentPhase: 'EIA', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -23.4013, lng: 29.4179 } },
      { name: 'Durban BESS', capacityMW: 40, technology: 'BESS', country: 'South Africa', currentPhase: 'PPA', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: auth.currentUser?.uid || 'system', coordinates: { lat: -29.8587, lng: 31.0218 } },
    ];

    for (const p of sampleProjects) {
      const projectRef = await addDoc(collection(db, 'projects'), p);
      
      // Seed some gates for each project
      const gates = [
        { name: 'Land Rights', status: 'In Progress', projectId: projectRef.id, createdAt: new Date().toISOString() },
        { name: 'EIA Permit', status: 'Not Started', projectId: projectRef.id, createdAt: new Date().toISOString() },
        { name: 'Grid Connection', status: 'Not Started', projectId: projectRef.id, createdAt: new Date().toISOString() },
      ];
      for (const gate of gates) {
        await addDoc(collection(db, 'projects', projectRef.id, 'gates'), gate);
      }
    }
    window.location.reload();
  };

  if (loading) return <div>Loading dashboard...</div>;

  const totalMW = projects.reduce((acc, p) => acc + p.capacityMW, 0);
  const techData = [
    { name: 'Solar', value: projects.filter(p => p.technology === 'Solar').length },
    { name: 'Wind', value: projects.filter(p => p.technology === 'Wind').length },
    { name: 'BESS', value: projects.filter(p => p.technology === 'BESS').length },
    { name: 'Hybrid', value: projects.filter(p => p.technology === 'Hybrid').length },
  ].filter(d => d.value > 0);

  const PHASES = ['Prospecting', 'Land rights', 'Resource', 'EIA', 'Grid', 'Permitting', 'PPA', 'Construction', 'COD'];
  const phaseData = PHASES.map(phase => ({
    name: phase,
    mw: projects.filter(p => p.currentPhase === phase).reduce((acc, p) => acc + p.capacityMW, 0)
  }));

  // Mock data for advanced widgets
  const riskData = projects.map(p => ({
    name: p.name,
    x: Math.random() * 100, // Probability
    y: p.capacityMW, // Impact
    z: Math.random() * 10 // Risk level
  }));

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Portfolio Dashboard</h1>
          <p className="text-zinc-500 mt-1">Real-time analytics across {projects.length} active projects</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={seedData} className="text-zinc-500">
            <Database className="mr-2 h-4 w-4" /> Seed Data
          </Button>
          <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 px-3 py-1">
            <Clock className="mr-2 h-3 w-3" /> Updated just now
          </Badge>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm bg-emerald-50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700">Total Pipeline</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-900">{totalMW.toLocaleString()} MW</div>
            <p className="text-xs text-emerald-600 mt-1">+12% from last quarter</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-amber-50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-700">Projects at Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900">3</div>
            <p className="text-xs text-amber-600 mt-1">2 critical permit delays</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Phase Velocity</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">4.2</div>
            <p className="text-xs text-blue-600 mt-1">Avg. months per phase</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-purple-50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Active Jurisdictions</CardTitle>
            <MapPin className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">5</div>
            <p className="text-xs text-purple-600 mt-1">Across Sub-Saharan Africa</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-zinc-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              Capacity by Phase (MW)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="mw" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-zinc-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-500" />
              Technology Split
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] flex flex-col items-center justify-center">
            <div className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={techData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {techData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-4">
              {techData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-zinc-600 font-medium">{d.name}</span>
                  <span className="text-zinc-400 ml-auto">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm border-zinc-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Risk Scatter Matrix
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" dataKey="x" name="Probability" unit="%" fontSize={11} />
                <YAxis type="number" dataKey="y" name="Impact" unit="MW" fontSize={11} />
                <ZAxis type="number" dataKey="z" range={[60, 400]} name="Risk Level" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Projects" data={riskData} fill="#f59e0b" />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-zinc-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              Bottleneck Heat Map (Mock)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['Permitting', 'Grid', 'Land rights'].map((bottleneck, i) => (
                <div key={bottleneck} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-zinc-700">{bottleneck}</span>
                    <span className="text-zinc-500">{85 - i * 15}% Stalled</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full",
                        i === 0 ? "bg-rose-500" : i === 1 ? "bg-amber-500" : "bg-blue-500"
                      )}
                      style={{ width: `${85 - i * 15}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-zinc-100">
                <p className="text-xs text-zinc-500 italic">
                  * Permitting remains the primary bottleneck across South African solar projects.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
