import React from 'react';
import { useProjects } from '@/hooks/useFirebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Clock, AlertCircle, Filter } from 'lucide-react';
import { collectionGroup, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Gate } from '@/types';

export default function Tasks() {
  const [tasks, setTasks] = React.useState<Gate[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Query all gates across all projects that are not completed
    const q = query(collectionGroup(db, 'gates'), where('status', 'in', ['In Progress', 'Blocked', 'Not Started']));
    return onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Gate)));
      setLoading(false);
    });
  }, []);

  if (loading) return <div>Loading tasks...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">My Tasks</h1>
          <p className="text-zinc-500 mt-1">Manage active regulatory gates and milestones</p>
        </div>
        <Button variant="outline" size="sm">
          <Filter className="mr-2 h-4 w-4" /> Filter
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <TaskColumn title="To Do" status="Not Started" tasks={tasks.filter(t => t.status === 'Not Started')} />
        <TaskColumn title="In Progress" status="In Progress" tasks={tasks.filter(t => t.status === 'In Progress')} />
        <TaskColumn title="Blocked" status="Blocked" tasks={tasks.filter(t => t.status === 'Blocked')} />
      </div>
    </div>
  );
}

function TaskColumn({ title, status, tasks }: { title: string, status: string, tasks: Gate[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="font-semibold text-zinc-700 flex items-center gap-2">
          {title}
          <Badge variant="secondary" className="bg-zinc-100 text-zinc-500">
            {tasks.length}
          </Badge>
        </h3>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <Card key={task.id} className="shadow-sm border-zinc-200 hover:border-emerald-500 transition-colors cursor-pointer">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <span className="font-medium text-zinc-900 leading-tight">{task.name}</span>
                <StatusIcon status={task.status} />
              </div>
              
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {task.category}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
        {tasks.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-zinc-100 rounded-xl">
            <p className="text-sm text-zinc-400">No tasks in this stage</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'Completed') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  if (status === 'Blocked') return <AlertCircle className="h-4 w-4 text-rose-500" />;
  if (status === 'In Progress') return <Clock className="h-4 w-4 text-blue-500" />;
  return <Circle className="h-4 w-4 text-zinc-300" />;
}

import { Button } from '@/components/ui/button';
