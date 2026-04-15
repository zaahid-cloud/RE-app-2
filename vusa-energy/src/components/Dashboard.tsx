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
  Cell
} from 'recharts';
import { Zap, Battery, Wind, Sun, AlertTriangle, TrendingUp, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

export default function Dashboard() {
  const { projects, loading } = useProjects();

  const seedData = async () => {
    const sampleProjects = [
      { name: 'Kalahari Solar Park', capacityMW: 150, technology: 'Solar', country: 'ZA', currentPhase: 'Construction', createdAt: new Date().toISOString(), coordinates: { lat: -28.4793, lng: 24.6727 } },
      { name: 'Cape Wind Farm', capacityMW: 200, technology: 'Wind', country: 'ZA', currentPhase: 'Permitting', createdAt: new Date().toISOString(), coordinates: { lat: -33.9249, lng: 18.4241 } },
      { name: 'Nairobi BESS', capacityMW: 50, technology: 'BESS', country: 'KE', currentPhase: 'Financial Close', createdAt: new Date().toISOString(), coordinates: { lat: -1.2921, lng: 36.8219 } },
      { name: 'Lagos Hybrid', capacityMW: 100, technology: 'Hybrid', country: 'NG', currentPhase: 'Prospecting', createdAt: new Date().toISOString(), coordinates: { lat: 6.5244, lng: 3.3792 } },
    ];

    for (const p of sampleProjects) {
      await addDoc(collection(db, 'projects'), p);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  const totalMW = projects.reduce((acc, p) => acc + p.capacityMW, 0);
  const techData = [
    { name: 'Solar', value: projects.filter(p => p.technology === 'Solar').length },
    { name: 'Wind', value: projects.filter(p => p.technology === 'Wind').length },
    { name: 'BESS', value: projects.filter(p => p.technology === 'BESS').length },
    { name: 'Hybrid', value: projects.filter(p => p.technology === 'Hybrid').length },
  ].filter(d => d.value > 0);

  const phaseData = [
    { name: 'Prospecting', mw: projects.filter(p => p.currentPhase === 'Prospecting').reduce((acc, p) => acc + p.capacityMW, 0) },
    { name: 'Site Assessment', mw: projects.filter(p => p.currentPhase === 'Site Assessment').reduce((acc, p) => acc + p.capacityMW, 0) },
    { name: 'Permitting', mw: projects.filter(p => p.currentPhase === 'Permitting').reduce((acc, p) => acc + p.capacityMW, 0) },
    { name: 'Financial Close', mw: projects.filter(p => p.currentPhase === 'Financial Close').reduce((acc, p) => acc + p.capacityMW, 0) },
    { name: 'Construction', mw: projects.filter(p => p.currentPhase === 'Construction').reduce((acc, p) => acc + p.capacityMW, 0) },
    { name: 'COD', mw: projects.filter(p => p.currentPhase === 'COD').reduce((acc, p) => acc + p.capacityMW, 0) },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Portfolio Dashboard</h1>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={seedData} className="text-zinc-500">
            <Database className="mr-2 h-4 w-4" /> Seed Data
          </Button>
          <div className="text-sm text-zinc-500">Last updated: {new Date().toLocaleDateString()}</div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Total Pipeline</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMW.toLocaleString()} MW</div>
            <p className="text-xs text-zinc-400">Across {projects.length} projects</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Projects at Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-zinc-400">Blocked regulatory gates</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Target COD (2026)</CardTitle>
            <Zap className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">450 MW</div>
            <p className="text-xs text-zinc-400">Scheduled for operation</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500">Active Permits</CardTitle>
            <FileText className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-zinc-400">In-progress applications</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Capacity by Phase (MW)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e5e5' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="mw" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Technology Split</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={techData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {techData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2 ml-4">
              {techData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-zinc-600">{d.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper for missing icon
function FileText(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}
