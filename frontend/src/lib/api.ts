import axios from 'axios';
import type { ApiResponse, Project, Task, TaskDependency, ImportResult } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Projects
export const getProjects = async (): Promise<Project[]> => {
  const response = await api.get<ApiResponse<Project[]>>('/projects');
  return response.data.data;
};

export const getProject = async (id: number): Promise<Project> => {
  const response = await api.get<ApiResponse<Project>>(`/projects/${id}`);
  return response.data.data;
};

export const createProject = async (project: Partial<Project>): Promise<Project> => {
  const response = await api.post<ApiResponse<Project>>('/projects', project);
  return response.data.data;
};

export const updateProject = async (id: number, project: Partial<Project>): Promise<Project> => {
  const response = await api.patch<ApiResponse<Project>>(`/projects/${id}`, project);
  return response.data.data;
};

export const deleteProject = async (id: number): Promise<void> => {
  await api.delete(`/projects/${id}`);
};

// Tasks
export const getTasks = async (
  projectId: number,
  from?: string,
  to?: string
): Promise<Task[]> => {
  const params = new URLSearchParams();
  if (from) params.append('from', from);
  if (to) params.append('to', to);

  const response = await api.get<ApiResponse<Task[]>>(
    `/projects/${projectId}/tasks?${params.toString()}`
  );
  return response.data.data;
};

export const getTask = async (id: number): Promise<Task> => {
  const response = await api.get<ApiResponse<Task>>(`/tasks/${id}`);
  return response.data.data;
};

export const createTask = async (projectId: number, task: Partial<Task>): Promise<Task> => {
  const response = await api.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, task);
  return response.data.data;
};

export const updateTask = async (id: number, task: Partial<Task>): Promise<Task> => {
  const response = await api.patch<ApiResponse<Task>>(`/tasks/${id}`, task);
  return response.data.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};

// Dependencies
export const getDependencies = async (taskId: number): Promise<TaskDependency[]> => {
  const response = await api.get<ApiResponse<TaskDependency[]>>(`/tasks/${taskId}/dependencies`);
  return response.data.data;
};

export const createDependency = async (
  taskId: number,
  dependency: Partial<TaskDependency>
): Promise<TaskDependency> => {
  const response = await api.post<ApiResponse<TaskDependency>>(
    `/tasks/${taskId}/dependencies`,
    dependency
  );
  return response.data.data;
};

export const deleteDependency = async (taskId: number, depId: number): Promise<void> => {
  await api.delete(`/tasks/${taskId}/dependencies/${depId}`);
};

// Import
export const importFile = async (file: File, dryRun: boolean = false): Promise<ImportResult> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('dryRun', String(dryRun));

  const response = await api.post<ApiResponse<ImportResult>>('/import-jobs', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data;
};
