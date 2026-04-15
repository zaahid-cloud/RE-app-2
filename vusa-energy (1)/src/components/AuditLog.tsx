import React from 'react';
import { useProjects } from '@/hooks/useFirebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, User, Tag, Info } from 'lucide-react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { format } from 'date-fns';

interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: any;
  source: 'ui' | 'ai';
  createdAt: string;
}

export default function AuditLog() {
  const [logs, setLogs] = React.useState<AuditLog[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AuditLog)));
      setLoading(false);
    });
  }, []);

  if (loading) return <div>Loading audit logs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Audit Log</h1>
        <p className="text-sm text-zinc-500">Last 50 system actions</p>
      </div>

      <div className="space-y-4">
        {logs.map((log) => (
          <Card key={log.id} className="shadow-sm border-zinc-200">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500">
                  <ActivityIcon action={log.action} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900">{log.action.replace(/_/g, ' ')}</span>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider">
                      {log.entityType}
                    </Badge>
                    {log.source === 'ai' && (
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none text-[10px]">
                        AI Action
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-zinc-500 flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1"><User className="h-3 w-3" /> {log.userId}</span>
                    <span className="flex items-center gap-1"><Info className="h-3 w-3" /> ID: {log.entityId}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-zinc-900">
                  {format(new Date(log.createdAt), 'MMM d, yyyy')}
                </div>
                <div className="text-xs text-zinc-400">
                  {format(new Date(log.createdAt), 'HH:mm:ss')}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ActivityIcon({ action }: { action: string }) {
  if (action.includes('CREATE')) return <Tag className="h-5 w-5" />;
  if (action.includes('UPDATE')) return <Clock className="h-5 w-5" />;
  return <Info className="h-5 w-5" />;
}

function ActivityIconAlt(props: any) {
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
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}
