export interface Project {
  id: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  status: 'active' | 'archived';
}

export interface Task {
  id: number;
  projectId: number;
  taskCode: string | null;
  name: string;
  assignee: string | null;
  startDate: string;
  endDate: string;
  progress: number;
  status: 'planned' | 'in_progress' | 'done' | 'blocked' | 'on_hold';
  parentTaskId: number | null;
  isMilestone: boolean;
  notes: string | null;
}

export interface TaskDependency {
  id: number;
  taskId: number;
  predecessorTaskId: number;
  type: 'FS' | 'SS' | 'FF' | 'SF';
}

export interface ApiResponse<T> {
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
  };
  errors: Array<{
    message: string;
  }>;
}

export interface ImportResult {
  jobId: number;
  status: string;
  totalRows: number;
  successCount: number;
  errorCount: number;
  skippedCount: number;
  errors: Array<{
    row: number;
    field: string;
    message: string;
  }>;
}
