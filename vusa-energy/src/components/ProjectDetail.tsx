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
  AlertCircle
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-100 rounded-lg">
              <Icon className="h-6 w-6 text-zinc-600" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{project.name}</h1>
            <Badge variant="outline" className="ml-2">{project.currentPhase}</Badge>
          </div>
          <p className="text-zinc-500 flex items-center gap-4">
            <span>{project.capacityMW} MW • {project.technology}</span>
            <span>{project.country}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">Edit Project</Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700">Export Report</Button>
        </div>
      </div>

      <Tabs defaultValue="gates" className="w-full">
        <TabsList className="bg-zinc-100 p-1">
          <TabsTrigger value="gates" className="data-[state=active]:bg-white">Gate Matrix</TabsTrigger>
          <TabsTrigger value="documents" className="data-[state=active]:bg-white">Documents</TabsTrigger>
          <TabsTrigger value="activity" className="data-[state=active]:bg-white">Activity Log</TabsTrigger>
          <TabsTrigger value="metadata" className="data-[state=active]:bg-white">Metadata</TabsTrigger>
        </TabsList>

        <TabsContent value="gates" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Regulatory Milestones</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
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
                      <TableCell className="font-medium">{gate.name}</TableCell>
                      <TableCell>
                        <Select 
                          value={gate.status} 
                          onValueChange={(val) => handleStatusChange(gate.id, val)}
                        >
                          <SelectTrigger className={cn("w-[140px] h-8", STATUS_COLORS[gate.status])}>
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
                      <TableCell className="text-zinc-500">
                        {gate.dueDate ? new Date(gate.dueDate).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell className="text-zinc-500">
                        {gate.expiryDate ? new Date(gate.expiryDate).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell className="text-zinc-500">Unassigned</TableCell>
                    </TableRow>
                  ))}
                  {gates.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-zinc-400">
                        No gates defined for this project.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Project Documents</CardTitle>
              <Button size="sm" variant="outline">Upload File</Button>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-zinc-200 rounded-lg bg-zinc-50">
                <FileText className="h-12 w-12 text-zinc-300 mb-4" />
                <p className="text-zinc-500">No documents uploaded yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <Input 
                      placeholder="Add a note..." 
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleAddNote} className="bg-emerald-600 hover:bg-emerald-700">Post</Button>
                  </div>
                </CardContent>
              </Card>
              <div className="space-y-4">
                {/* Notes would be mapped here */}
                <p className="text-center py-8 text-zinc-400">No activity logged yet.</p>
              </div>
            </div>
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Project Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Created At</span>
                    <span className="font-medium">{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Target COD</span>
                    <span className="font-medium">{project.targetCOD ? new Date(project.targetCOD).toLocaleDateString() : 'TBD'}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { cn } from '@/lib/utils';
