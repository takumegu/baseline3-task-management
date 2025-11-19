'use client';

import { Gantt, Task as GanttTask, ViewMode } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';
import { Task } from '@/types';
import { useState, useMemo } from 'react';

interface GanttChartProps {
  tasks: Task[];
  onTaskChange?: (task: Task) => void;
  onTaskClick?: (task: Task) => void;
}

export default function GanttChart({ tasks, onTaskChange, onTaskClick }: GanttChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Week);

  // タスクをGanttライブラリの形式に変換
  const ganttTasks: GanttTask[] = useMemo(() => {
    return tasks.map((task) => {
      const startDate = new Date(task.startDate);
      const endDate = new Date(task.endDate);

      return {
        id: String(task.id),
        name: task.name,
        start: startDate,
        end: endDate,
        progress: task.progress,
        type: task.isMilestone ? 'milestone' : 'task',
        dependencies: [], // 依存関係は後で実装
        styles: {
          backgroundColor: getStatusColor(task.status),
          backgroundSelectedColor: getStatusColor(task.status, 0.8),
        },
      } as GanttTask;
    });
  }, [tasks]);

  const handleTaskChange = (task: GanttTask) => {
    // ガントチャート上でタスクが変更された時
    const originalTask = tasks.find((t) => String(t.id) === task.id);
    if (originalTask && onTaskChange) {
      const updatedTask: Task = {
        ...originalTask,
        startDate: task.start.toISOString().split('T')[0],
        endDate: task.end.toISOString().split('T')[0],
        progress: task.progress,
      };
      onTaskChange(updatedTask);
    }
  };

  const handleTaskClick = (task: GanttTask) => {
    const originalTask = tasks.find((t) => String(t.id) === task.id);
    if (originalTask && onTaskClick) {
      onTaskClick(originalTask);
    }
  };

  if (tasks.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
        タスクがありません。タスクを追加してください。
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
        <button
          onClick={() => setViewMode(ViewMode.Day)}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: viewMode === ViewMode.Day ? '#3498db' : '#ecf0f1',
            color: viewMode === ViewMode.Day ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          日
        </button>
        <button
          onClick={() => setViewMode(ViewMode.Week)}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: viewMode === ViewMode.Week ? '#3498db' : '#ecf0f1',
            color: viewMode === ViewMode.Week ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          週
        </button>
        <button
          onClick={() => setViewMode(ViewMode.Month)}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: viewMode === ViewMode.Month ? '#3498db' : '#ecf0f1',
            color: viewMode === ViewMode.Month ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          月
        </button>
      </div>

      <div style={{ overflow: 'auto' }}>
        <Gantt
          tasks={ganttTasks}
          viewMode={viewMode}
          onDateChange={handleTaskChange}
          onProgressChange={handleTaskChange}
          onClick={handleTaskClick}
          locale="ja"
          listCellWidth=""
          columnWidth={viewMode === ViewMode.Month ? 300 : viewMode === ViewMode.Week ? 250 : 60}
        />
      </div>
    </div>
  );
}

function getStatusColor(status: string, opacity: number = 1): string {
  const colors: { [key: string]: string } = {
    planned: `rgba(108, 117, 125, ${opacity})`, // グレー
    in_progress: `rgba(52, 152, 219, ${opacity})`, // 青
    done: `rgba(40, 167, 69, ${opacity})`, // 緑
    blocked: `rgba(220, 53, 69, ${opacity})`, // 赤
    on_hold: `rgba(255, 193, 7, ${opacity})`, // 黄
  };
  return colors[status] || colors.planned;
}
