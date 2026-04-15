import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProject, useGates } from '@/hooks/useFirebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Sun, 
  Wind, 
  Battery, 
  Zap, 
  Calendar, 
  FileText, 
  MessageSquare, 
  Info,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TECH_ICONS: Record<string, any> = {
  Solar: Sun,
  Wind: Wind,
  BESS: Battery,
  Hybrid: Zap
};

const STATUS_COLORS: Record<string, string> = {
  'Not Started': 'bg-zinc-100 text-zinc-600',
  'In Progress': 'bg-blue-100 text-blue-600',
  'Blocked': 'bg-red-100 text-red-600',
  'Completed': 'bg-emerald-100 text-emerald-600',
  'N/A': 'bg-zinc-100 text-zinc-400'
};

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const { project, loading: projectLoading } = useProject(projectId!);
  const { gates, loading: gatesLoading } = useGates(projectId!);
  const [newNote, setNewNote] = useState('');

  if (projectLoading || gatesLoading) return <div>Loading project details...</div>;
  if (!project) return <div>Project not found</div>;

  const Icon = TECH_ICONS[project.technology] || Zap;

  const handleStatusChange = async (gateId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'projects', projectId!, 'gates', gateId), {
        status: newStatus
      });
    } catch (error) {
      console.error("Error updating gate status:", error);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    try {
      await addDoc(collection(db, 'projects', projectId!, 'notes'), {
        content: newNote,
        authorId: 'current-user-id', // Replace with real UID
        createdAt: new Date().toISOString()
      });
      setNewNote('');
    } catch (error) {
      console.error("Error adding note:", error);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Icon className="h-6 w-6 text-zinc-600" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{project.name}</h1>
            <Badge variant="outline" className="ml-2 bg-zinc-50">{project.currentPhase}</Badge>
          </div>
          <p className="text-zinc-500 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5" /> {project.capacityMW} MW</span>
            <span className="flex items-center gap-1.5"><Info className="h-3.5 w-3.5" /> {project.technology}</span>
            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Created {new Date(project.createdAt).toLocaleDateString()}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">Edit Project</Button>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Export Report</Button>
        </div>
      </div>

      <Tabs defaultValue="gates" className="w-full">
        <TabsList className="bg-zinc-100/50 p-1 border border-zinc-200/50 rounded-xl">
          <TabsTrigger value="gates" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Gate Matrix</TabsTrigger>
          <TabsTrigger value="documents" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Documents</TabsTrigger>
          <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Activity Log</TabsTrigger>
          <TabsTrigger value="metadata" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Metadata</TabsTrigger>
        </TabsList>

        <TabsContent value="gates" className="mt-6">
          <Card className="shadow-sm border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Regulatory Milestones</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Gate Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Assignee</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gates.map((gate) => (
                    <TableRow key={gate.id}>
                      <TableCell className="font-medium text-zinc-900">{gate.name}</TableCell>
                      <TableCell>
                        <Select 
                          value={gate.status} 
                          onValueChange={(val) => handleStatusChange(gate.id, val)}
                        >
                          <SelectTrigger className={cn("w-[140px] h-8 text-xs font-medium", STATUS_COLORS[gate.status])}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Not Started">Not Started</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="Blocked">Blocked</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                            <SelectItem value="N/A">N/A</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-zinc-500 text-sm">
                        {gate.dueDate ? new Date(gate.dueDate).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell className="text-zinc-500 text-sm">
                        {gate.expiryDate ? new Date(gate.expiryDate).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell className="text-zinc-500 text-sm italic">Unassigned</TableCell>
                    </TableRow>
                  ))}
                  {gates.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-zinc-400">
                        <div className="flex flex-col items-center gap-2">
                          <Clock className="h-8 w-8 text-zinc-200" />
                          <p>No gates defined for this project.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="mt-6">
          <Card className="shadow-sm border-zinc-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">Project Documents</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-500" />
                  AI Analyze
                </Button>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                  <Upload className="h-4 w-4" />
                  Upload
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-zinc-100 rounded-xl bg-zinc-50/50">
                <div className="h-16 w-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                  <FileText className="h-8 w-8 text-zinc-300" />
                </div>
                <p className="text-zinc-500 font-medium">No documents uploaded yet.</p>
                <p className="text-zinc-400 text-sm mt-1">Drag and drop files here or click upload</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Card className="shadow-sm border-zinc-200">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <Input 
                      placeholder="Add a note or update..." 
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="flex-1 bg-zinc-50 border-none focus-visible:ring-1 focus-visible:ring-emerald-500"
                    />
                    <Button onClick={handleAddNote} className="bg-emerald-600 hover:bg-emerald-700 px-6">Post</Button>
                  </div>
                </CardContent>
              </Card>
              <div className="space-y-4">
                <div className="text-center py-12 border border-zinc-100 rounded-xl bg-white">
                  <MessageSquare className="h-8 w-8 text-zinc-200 mx-auto mb-2" />
                  <p className="text-zinc-400 text-sm">No activity logged yet.</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <Card className="shadow-sm border-zinc-200">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-zinc-400">Project Snapshot</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Created At</span>
                    <span className="font-semibold text-zinc-900">{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Target COD</span>
                    <span className="font-semibold text-zinc-900">{project.targetCOD ? new Date(project.targetCOD).toLocaleDateString() : 'TBD'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Jurisdiction</span>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-none">{project.country}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="metadata" className="mt-6">
          <Card className="shadow-sm border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Technical & Regulatory Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="technical" className="border-zinc-100">
                  <AccordionTrigger className="hover:no-underline">Technical Specifications</AccordionTrigger>
                  <AccordionContent className="grid grid-cols-2 gap-4 py-4">
                    <div className="space-y-1">
                      <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Technology</p>
                      <p className="text-sm font-medium text-zinc-900">{project.technology}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Capacity (MW)</p>
                      <p className="text-sm font-medium text-zinc-900">{project.capacityMW}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Grid Connection Point</p>
                      <p className="text-sm font-medium text-zinc-900">TBD</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="regulatory" className="border-zinc-100">
                  <AccordionTrigger className="hover:no-underline">Regulatory Framework ({project.country})</AccordionTrigger>
                  <AccordionContent className="py-4 space-y-4">
                    <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                      <p className="text-sm text-zinc-600 leading-relaxed italic">
                        Showing regulatory requirements for {project.country}. This template includes EIA, Grid Access, and PPA milestones specific to local energy regulators.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Primary Regulator</p>
                        <p className="text-sm font-medium text-zinc-900">National Energy Board</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Environmental Authority</p>
                        <p className="text-sm font-medium text-zinc-900">Dept of Environment</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
