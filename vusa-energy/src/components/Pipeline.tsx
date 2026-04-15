import React, { useState } from 'react';
import { useProjects } from '@/hooks/useFirebase';
import { Project, ProjectPhase } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, MoreVertical, Sun, Wind, Battery, Zap } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const PHASES: ProjectPhase[] = [
  'Prospecting',
  'Site Assessment',
  'Permitting',
  'Financial Close',
  'Construction',
  'COD'
];

const TECH_ICONS: Record<string, any> = {
  Solar: Sun,
  Wind: Wind,
  BESS: Battery,
  Hybrid: Zap
};

export default function Pipeline() {
  const { projects, loading } = useProjects();

  if (loading) return <div>Loading pipeline...</div>;

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Pipeline Board</h1>
        <Button className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 h-full min-w-max">
          {PHASES.map((phase) => (
            <div key={phase} className="w-80 flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="font-semibold text-zinc-700 flex items-center gap-2">
                  {phase}
                  <Badge variant="secondary" className="bg-zinc-200 text-zinc-600">
                    {projects.filter(p => p.currentPhase === phase).length}
                  </Badge>
                </h3>
                <span className="text-xs text-zinc-400 font-medium">
                  {projects.filter(p => p.currentPhase === phase).reduce((acc, p) => acc + p.capacityMW, 0)} MW
                </span>
              </div>

              <div className="flex-1 bg-zinc-100/50 rounded-xl p-3 space-y-3 overflow-y-auto">
                {projects
                  .filter(p => p.currentPhase === phase)
                  .map((project) => (
                    <div key={project.id}>
                      <ProjectCard project={project} />
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const Icon = TECH_ICONS[project.technology] || Zap;

  return (
    <Link to={`/projects/${project.id}`}>
      <Card className="shadow-sm hover:shadow-md transition-shadow cursor-pointer border-zinc-200">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className={cn(
                "p-1.5 rounded-md",
                project.technology === 'Solar' ? "bg-amber-100 text-amber-600" :
                project.technology === 'Wind' ? "bg-blue-100 text-blue-600" :
                project.technology === 'BESS' ? "bg-emerald-100 text-emerald-600" :
                "bg-purple-100 text-purple-600"
              )}>
                <Icon className="h-4 w-4" />
              </div>
              <span className="font-semibold text-zinc-900 truncate max-w-[180px]">{project.name}</span>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">{project.capacityMW} MW</span>
            <span className="text-zinc-400">{project.country}</span>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500" 
                style={{ width: `${(PHASES.indexOf(project.currentPhase) + 1) / PHASES.length * 100}%` }} 
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
