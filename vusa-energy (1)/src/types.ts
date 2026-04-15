export type Technology = 'Solar' | 'Wind' | 'BESS' | 'Hybrid';
export type ProjectPhase = 'Prospecting' | 'Land rights' | 'Resource' | 'EIA' | 'Grid' | 'Permitting' | 'PPA' | 'Construction' | 'COD';
export type GateStatus = 'Not Started' | 'In Progress' | 'Blocked' | 'Completed' | 'N/A';
export type UserRole = 'admin' | 'member';

export interface Project {
  id: string;
  name: string;
  capacityMW: number;
  technology: Technology;
  country: string;
  coordinates?: { lat: number; lng: number };
  currentPhase: ProjectPhase;
  targetCOD?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface Gate {
  id: string;
  projectId: string;
  name: string;
  status: GateStatus;
  dueDate?: string;
  expiryDate?: string;
  assigneeId?: string;
  category?: string;
}


export interface ProjectDocument {
  id: string;
  projectId: string;
  fileName: string;
  storageUrl: string;
  uploadedAt: string;
  documentMetadata?: Record<string, any>;
}

export interface ProjectNote {
  id: string;
  projectId: string;
  content: string;
  authorId: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
}
