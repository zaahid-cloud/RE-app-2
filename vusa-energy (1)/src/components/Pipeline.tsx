import React, { useState } from 'react';
import { useProjects } from '@/hooks/useFirebase';
import { Project, ProjectPhase } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, MoreVertical, Sun, Wind, Battery, Zap } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const PHASES: ProjectPhase[] = [
  'Prospecting',
  'Land rights',
  'Resource',
  'EIA',
  'Grid',
  'Permitting',
  'PPA',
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
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (loading) return <div>Loading pipeline...</div>;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const projectId = active.id as string;
    const overId = over.id as string;

    // If dropped over a column (phase)
    if (PHASES.includes(overId as ProjectPhase)) {
      const project = projects.find(p => p.id === projectId);
      if (project && project.currentPhase !== overId) {
        try {
          await updateDoc(doc(db, 'projects', projectId), {
            currentPhase: overId as ProjectPhase,
            updatedAt: new Date().toISOString()
          });
          
          // Log audit
          await addDoc(collection(db, 'auditLogs'), {
            userId: 'current-user-id', // Replace with real UID
            action: 'UPDATE_PHASE',
            entityType: 'Project',
            entityId: projectId,
            details: { from: project.currentPhase, to: overId },
            source: 'ui',
            createdAt: new Date().toISOString()
          });
        } catch (error) {
          console.error("Error updating phase:", error);
        }
      }
    }
  };

  const activeProject = activeId ? projects.find(p => p.id === activeId) : null;

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Pipeline Board</h1>
        <Button className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto pb-4">
          <div className="flex gap-6 h-full min-w-max">
            {PHASES.map((phase) => (
              <PhaseColumn 
                key={phase} 
                phase={phase} 
                projects={projects.filter(p => p.currentPhase === phase)} 
              />
            ))}
          </div>
        </div>
        <DragOverlay>
          {activeProject ? (
            <div className="w-80 opacity-80 rotate-3 cursor-grabbing">
              <ProjectCard project={activeProject} isOverlay />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

const PhaseColumn: React.FC<{ phase: ProjectPhase; projects: Project[] }> = ({ phase, projects }) => {
  const { setNodeRef } = useSortable({
    id: phase,
    data: {
      type: 'Column',
      phase,
    },
  });

  return (
    <div ref={setNodeRef} className="w-80 flex flex-col gap-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="font-semibold text-zinc-700 flex items-center gap-2">
          {phase}
          <Badge variant="secondary" className="bg-zinc-200 text-zinc-600">
            {projects.length}
          </Badge>
        </h3>
        <span className="text-xs text-zinc-400 font-medium">
          {projects.reduce((acc, p) => acc + p.capacityMW, 0)} MW
        </span>
      </div>

      <div className="flex-1 bg-zinc-100/50 rounded-xl p-3 space-y-3 overflow-y-auto">
        <SortableContext items={projects.map(p => p.id)} strategy={verticalListSortingStrategy}>
          {projects.map((project) => (
            <SortableProjectCard key={project.id} project={project} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

const SortableProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: project.id,
    data: {
      type: 'Project',
      project,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <div 
        ref={setNodeRef} 
        style={style} 
        className="h-[120px] rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50" 
      />
    );
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <ProjectCard project={project} />
    </div>
  );
};

const ProjectCard: React.FC<{ project: Project; isOverlay?: boolean }> = ({ project, isOverlay }) => {
  const Icon = TECH_ICONS[project.technology] || Zap;

  return (
    <Link to={isOverlay ? '#' : `/projects/${project.id}`} onClick={(e) => isOverlay && e.preventDefault()}>
      <Card className={cn(
        "shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing border-zinc-200",
        isOverlay && "shadow-xl border-emerald-500"
      )}>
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
};
